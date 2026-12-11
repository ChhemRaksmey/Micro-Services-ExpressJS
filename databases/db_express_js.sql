

-- DROP FUNCTION IF EXISTS fn_generate_id CASCADE;
-- CREATE OR REPLACE FUNCTION fn_generate_id(
--     p_prefix      TEXT,
-- 	p_is_date     BOOLEAN,
--     p_is_random   BOOLEAN,
--     p_seq_length  INTEGER
-- )
-- RETURNS TEXT AS $$
-- DECLARE
--     v_final_id  TEXT := '';
-- BEGIN

--     IF p_seq_length IS NULL OR p_seq_length <= 0 THEN
--         RAISE EXCEPTION 'seq_length must be greater than 0';
--     END IF;

-- 	v_final_id := v_final_id || p_prefix;

-- 	IF p_is_date THEN
-- 		v_final_id := v_final_id || to_char(NOW(), 'YYDDD');
-- 	END IF;

--     IF p_is_random THEN
--         v_final_id := v_final_id || substr(md5(random()::text), 1, p_seq_length);
--     ELSE
--         v_final_id := v_final_id || lpad(nextval('custom_id_seq')::text, p_seq_length, '0');
--     END IF;

--     RETURN v_final_id;
-- END;
-- $$ LANGUAGE plpgsql;


-- SELECT
-- 	fn_generate_id('CAS', TRUE, FALSE, 4),
-- 	fn_generate_id('CAS', FALSE, TRUE, 6)
-- ;



-- DROP TABLE IF EXISTS sys_user ;
-- CREATE TABLE sys_user (
-- 	id_user CHARACTER VARYING(35) PRIMARY KEY,
-- 	signon_name CHARACTER VARYING(50) NOT NULL,
-- 	full_name CHARACTER VARYING(50) NOT NULL,
-- 	user_password TEXT NOT NULL
-- );

-- DROP TABLE IF EXISTS sys_branch CASCADE;
-- CREATE TABLE sys_branch (
-- 	id_branch CHARACTER VARYING(35) PRIMARY KEY,
-- 	short_name CHARACTER VARYING(15) NOT NULL,
-- 	full_name CHARACTER VARYING(100) NOT NULL
-- );

-- DROP TABLE IF EXISTS sys_currency CASCADE;
-- CREATE TABLE sys_currency (
-- 	id_currency CHARACTER VARYING(3) PRIMARY KEY,
-- 	full_name CHARACTER VARYING(100) NOT NULL,
-- 	symbol CHARACTER VARYING(3) NULL,
-- 	buy_rate NUMERIC(25, 2) NULL,
-- 	sell_rate NUMERIC(25, 2) NULL,
-- 	middle_rate NUMERIC(25, 2) NULL
-- );

-- DROP TABLE IF EXISTS bck_acquisition CASCADE;
-- CREATE TABLE bck_acquisition (
-- 	id_acquisition CHARACTER VARYING(35) PRIMARY KEY,
-- 	giving_name CHARACTER VARYING(100) NULL,
-- 	full_name CHARACTER VARYING(100) NULL,
-- 	giving_name_kh CHARACTER VARYING(100) NULL,
-- 	full_name_kh CHARACTER VARYING(100) NULL,
-- 	short_name CHARACTER VARYING(100) NULL,
-- 	mnemonic CHARACTER VARYING(15) NULL,
-- 	id_gender CHARACTER VARYING(35) NULL,
-- 	birth_date DATE NULL,
-- 	birth_village CHARACTER VARYING(35) NULL,
-- 	birth_street CHARACTER VARYING(100) NULL,
-- 	birth_house CHARACTER VARYING(100) NULL,
-- 	current_village CHARACTER VARYING(35) NULL,
-- 	current_street CHARACTER VARYING(100) NULL,
-- 	current_house CHARACTER VARYING(100) NULL,
-- 	current_postal_code CHARACTER VARYING(15) NULL,
-- 	current_pin_address CHARACTER VARYING(50) NULL,
-- 	occupation CHARACTER VARYING(100) NULL,
-- 	total_monthly_income NUMERIC(25, 2) NULL,
-- 	id_nationality CHARACTER VARYING(35) NULL,
-- 	legal_doc_name CHARACTER VARYING(35) NULL,
-- 	legal_doc_no CHARACTER VARYING(35) NULL,
-- 	legal_doc_holder_name CHARACTER VARYING(150) NULL,
-- 	legal_doc_date_expire DATE NULL,
-- 	legal_doc_issue_by CHARACTER VARYING(35) NULL
-- );

DROP TABLE IF EXISTS bck_acquisition_request CASCADE;
CREATE TABLE bck_acquisition_request (
	id_acquisition_request CHARACTER VARYING(35) PRIMARY KEY,
	id_branch CHARACTER VARYING(35) NULL,
	id_dealer CHARACTER VARYING(35) NULL,
	id_officer CHARACTER VARYING(35) NULL,
	id_product CHARACTER VARYING(35) NULL,
	id_collat_type CHARACTER VARYING(35) NULL,
	collat_full_name CHARACTER VARYING(150) NULL,
	collat_issue_no CHARACTER VARYING(35) NULL,
	collat_issue_date DATE NULL,
	collat_market_value NUMERIC(25, 2) NULL,
	collat_currency CHARACTER VARYING(3) NULL,
	collat_remark TEXT NULL,
	req_amount NUMERIC(25, 2) NULL,
	req_down_payment NUMERIC(25, 2) NULL,
	req_currency CHARACTER VARYING(3) NULL,
	req_term NUMERIC(25, 0) NULL,
	req_remark TEXT NULL
);




DROP FUNCTION IF EXISTS fn_tg_bck_acquisition_request_bi CASCADE;
CREATE OR REPLACE FUNCTION fn_tg_bck_acquisition_request_bi()
RETURNS TRIGGER AS $$
BEGIN

    IF NEW.id_acquisition_request IS NULL OR NEW.id_acquisition_request = '' THEN
        NEW.id_acquisition_request := fn_generate_id('LDR', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


DROP TRIGGER IF EXISTS tg_bck_acquisition_request_bi ON bck_acquisition_request CASCADE;
CREATE TRIGGER tg_bck_acquisition_request_bi
BEFORE INSERT ON bck_acquisition_request
FOR EACH ROW
EXECUTE FUNCTION fn_tg_bck_acquisition_request_bi();





SELECT * FROM bck_acquisition_request;



