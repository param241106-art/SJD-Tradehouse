-- Existing enquiry tables are retained; new forms write through the Edge Function only.
DROP POLICY IF EXISTS anon_insert_rfq ON public.rfq_submissions;
DROP POLICY IF EXISTS anon_insert_contact ON public.contact_submissions;
DROP POLICY IF EXISTS anon_insert_newsletter ON public.newsletter_submissions;

CREATE TABLE public.sjd_reference_counters (kind text NOT NULL, year integer NOT NULL, value integer NOT NULL, PRIMARY KEY (kind,year));
CREATE TABLE public.sjd_rate_limits (key text NOT NULL, bucket timestamptz NOT NULL, count integer NOT NULL, PRIMARY KEY(key,bucket));
CREATE TABLE public.sjd_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key uuid NOT NULL UNIQUE,
  reference text NOT NULL UNIQUE,
  kind text NOT NULL CHECK(kind IN ('rfq','supplier','contact')),
  payload jsonb NOT NULL, payload_hash text NOT NULL,
  origin text NOT NULL, consent_at timestamptz NOT NULL DEFAULT now(),
  privacy_version text NOT NULL DEFAULT '2026-11-29-draft',
  email_status text NOT NULL DEFAULT 'pending' CHECK(email_status IN ('pending','sent')),
  mail_payload jsonb NOT NULL DEFAULT '[]'::jsonb,
  mail_attempted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.sjd_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sjd_reference_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sjd_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sjd_enquiries, public.sjd_reference_counters, public.sjd_rate_limits FROM anon, authenticated;
GRANT ALL ON public.sjd_enquiries, public.sjd_reference_counters, public.sjd_rate_limits TO service_role;

CREATE FUNCTION public.reserve_sjd_enquiry(p_kind text,p_key uuid,p_payload jsonb,p_hash text,p_rate_key text,p_email_key text,p_origin text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.sjd_enquiries; yr integer; seq integer; prefix text; bucket_time timestamptz; hits integer; rate_key text;
BEGIN
  IF p_kind NOT IN ('rfq','supplier','contact') THEN RAISE EXCEPTION 'invalid_kind'; END IF;
  -- Serialise the same submission key. Retries cannot allocate a second reference.
  PERFORM pg_advisory_xact_lock(hashtextextended(p_key::text,0));
  SELECT * INTO r FROM public.sjd_enquiries WHERE idempotency_key=p_key;
  IF FOUND THEN
    IF r.payload_hash<>p_hash THEN RAISE EXCEPTION 'key_conflict'; END IF;
    RETURN jsonb_build_object('reference',r.reference,'email_status',r.email_status,'created_at',r.created_at,'mail_payload',r.mail_payload);
  END IF;
  bucket_time=date_trunc('hour',now());
  FOREACH rate_key IN ARRAY ARRAY['ip:'||p_rate_key,'email:'||p_email_key] LOOP
    INSERT INTO public.sjd_rate_limits AS limits(key,bucket,count) VALUES(rate_key,bucket_time,1)
      ON CONFLICT(key,bucket) DO UPDATE SET count=limits.count+1 RETURNING count INTO hits;
    IF hits>10 THEN RAISE EXCEPTION 'rate_limit'; END IF;
  END LOOP;
  DELETE FROM public.sjd_rate_limits WHERE bucket<now()-interval '2 days';
  yr=extract(year FROM now() AT TIME ZONE 'Asia/Kolkata');
  INSERT INTO public.sjd_reference_counters AS counters(kind,year,value) VALUES(p_kind,yr,1)
    ON CONFLICT(kind,year) DO UPDATE SET value=counters.value+1 RETURNING value INTO seq;
  IF seq>9999 THEN RAISE EXCEPTION 'annual_reference_limit'; END IF;
  prefix=CASE p_kind WHEN 'rfq' THEN 'RFQ' WHEN 'supplier' THEN 'SUP' ELSE 'CON' END;
  INSERT INTO public.sjd_enquiries(idempotency_key,reference,kind,payload,payload_hash,origin)
    VALUES(p_key,'SJD-'||prefix||'-'||yr||'-'||lpad(seq::text,4,'0'),p_kind,p_payload,p_hash,p_origin) RETURNING * INTO r;
  RETURN jsonb_build_object('reference',r.reference,'email_status',r.email_status,'created_at',r.created_at,'mail_payload',r.mail_payload);
END; $$;
REVOKE ALL ON FUNCTION public.reserve_sjd_enquiry(text,uuid,jsonb,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_sjd_enquiry(text,uuid,jsonb,text,text,text,text) TO service_role;
