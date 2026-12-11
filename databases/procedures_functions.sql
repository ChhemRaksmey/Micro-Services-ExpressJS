

DROP FUNCTION IF EXISTS fn_generate_id CASCADE;
CREATE OR REPLACE FUNCTION fn_generate_id(
    p_prefix      TEXT,
	p_is_date     BOOLEAN,
    p_is_random   BOOLEAN,
    p_seq_length  INTEGER
)
RETURNS TEXT AS $$
DECLARE
    v_final_id  TEXT := '';
BEGIN

    IF p_seq_length IS NULL OR p_seq_length <= 0 THEN
        RAISE EXCEPTION 'seq_length must be greater than 0';
    END IF;

	v_final_id := v_final_id || p_prefix;

	IF p_is_date THEN
		v_final_id := v_final_id || to_char(NOW(), 'YYDDD');
	END IF;

    IF p_is_random THEN
        v_final_id := v_final_id || substr(md5(random()::text), 1, p_seq_length);
    ELSE
		EXECUTE 'CREATE SEQUENCE IF NOT EXISTS custom_id_seq';
        v_final_id := v_final_id || lpad(nextval('custom_id_seq')::text, p_seq_length, '0');
    END IF;

    RETURN v_final_id;
END;
$$ LANGUAGE plpgsql;


SELECT
	fn_generate_id('CAS', TRUE, FALSE, 4),
	fn_generate_id('CAS', FALSE, TRUE, 6)
;



