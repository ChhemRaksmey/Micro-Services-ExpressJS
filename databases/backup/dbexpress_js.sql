--
-- PostgreSQL database dump
--

\restrict qP7JFIe8mSiUj7klUMoLD2MtRtSxdFQsqb6X7BNVM4O9vHL4dsgtTSpV7JI3HSp

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

-- Started on 2026-12-11 23:07:59

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 259 (class 1255 OID 22442)
-- Name: fn_bck_cbc_enquiry_master_bi(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_bck_cbc_enquiry_master_bi() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF NEW.id_cbc_enquiry IS NULL OR NEW.id_cbc_enquiry = '' THEN
        NEW.id_cbc_enquiry := fn_generate_id('CBC', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.fn_bck_cbc_enquiry_master_bi() OWNER TO postgres;

--
-- TOC entry 255 (class 1255 OID 18930)
-- Name: fn_generate_id(text, boolean, boolean, integer); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_generate_id(p_prefix text, p_is_date boolean, p_is_random boolean, p_seq_length integer) RETURNS text
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.fn_generate_id(p_prefix text, p_is_date boolean, p_is_random boolean, p_seq_length integer) OWNER TO postgres;

--
-- TOC entry 257 (class 1255 OID 18975)
-- Name: fn_tg_bck_acquisition_bi(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_tg_bck_acquisition_bi() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF NEW.id_acquisition IS NULL OR NEW.id_acquisition = '' THEN
        NEW.id_acquisition := fn_generate_id('CAQ', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.fn_tg_bck_acquisition_bi() OWNER TO postgres;

--
-- TOC entry 256 (class 1255 OID 18932)
-- Name: fn_tg_bck_acquisition_request_bi(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_tg_bck_acquisition_request_bi() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF NEW.id_acquisition_request IS NULL OR NEW.id_acquisition_request = '' THEN
        NEW.id_acquisition_request := fn_generate_id('LDR', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.fn_tg_bck_acquisition_request_bi() OWNER TO postgres;

--
-- TOC entry 258 (class 1255 OID 18977)
-- Name: fn_tg_sys_user_bi(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.fn_tg_sys_user_bi() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN

    IF NEW.id_user IS NULL OR NEW.id_user = '' THEN
        NEW.id_user := fn_generate_id('USR', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.fn_tg_sys_user_bi() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 228 (class 1259 OID 18900)
-- Name: bck_acquisition; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_acquisition (
    id_acquisition character varying(35) NOT NULL,
    giving_name character varying(100),
    full_name character varying(100),
    giving_name_kh character varying(100),
    full_name_kh character varying(100),
    short_name character varying(100),
    mnemonic character varying(15),
    id_gender character varying(35),
    birth_date date,
    birth_village character varying(35),
    birth_street character varying(100),
    birth_house character varying(100),
    current_village character varying(35),
    current_street character varying(100),
    current_house character varying(100),
    current_postal_code character varying(15),
    current_pin_address character varying(50),
    occupation character varying(100),
    total_monthly_income numeric(25,2),
    id_nationality character varying(35),
    legal_doc_name character varying(35),
    legal_doc_no character varying(35),
    legal_doc_holder_name character varying(150),
    legal_doc_date_expire date,
    legal_doc_issue_by character varying(35)
);


ALTER TABLE public.bck_acquisition OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 18908)
-- Name: bck_acquisition_request; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_acquisition_request (
    id_acquisition_request character varying(35) NOT NULL,
    id_branch character varying(35),
    id_dealer character varying(35),
    id_officer character varying(35),
    id_product character varying(35),
    id_collat_type character varying(35),
    collat_full_name character varying(150),
    collat_issue_no character varying(35),
    collat_issue_date date,
    collat_market_value numeric(25,2),
    collat_currency character varying(3),
    collat_remark text,
    req_amount numeric(25,2),
    req_down_payment numeric(25,2),
    req_currency character varying(3),
    req_term numeric(25,0),
    req_remark text
);


ALTER TABLE public.bck_acquisition_request OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 22255)
-- Name: bck_cbc_enquiry_consumers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_enquiry_consumers (
    id integer NOT NULL,
    id_cbc_enquiry character varying(35),
    id_acquisition character varying(35),
    cons_id_applciation_type character varying(35),
    cons_id_legal_type character varying(35),
    cons_legal_no character varying(35),
    cons_legal_date_expire date,
    cons_id_gender character varying(35),
    cons_id_marital_status character varying(35),
    cons_id_nationlaity character varying(3),
    cons_birth_date date,
    cons_birth_id_country character varying(3),
    cons_birth_id_province character varying(2),
    cons_birth_id_district character varying(4),
    cons_birth_id_commune character varying(6),
    cons_family_name character varying(150),
    cons_giving_name character varying(150),
    cons_family_name_kh character varying(150),
    cons_giving_name_kh character varying(150),
    cons_email character varying(100),
    cons_phone character varying(25),
    adr_id_type character varying(35),
    adr_id_country character varying(3),
    adr_id_province character varying(2),
    adr_id_district character varying(4),
    adr_id_commune character varying(6),
    adr_id_village character varying(8),
    adr_village_other character varying(150),
    adr_village_other_kh character varying(150),
    adr_address_line character varying(150),
    adr_address_line_kh character varying(150),
    adr_postal_code character varying(15),
    adr_city character varying(150),
    adr_city_kh character varying(150),
    occ_id_employment_type character varying(35),
    occ_self_employed character varying(35),
    occ_length_of_service integer,
    occ_occupation character varying(150),
    occ_total_monthly_income numeric(25,2),
    occ_id_currency character varying(3),
    occ_employer_name character varying(150),
    occ_id_employer_address_type character varying(35),
    occ_id_country character varying(3),
    occ_id_province character varying(3),
    occ_id_district character varying(4),
    occ_id_commune character varying(6),
    occ_id_village character varying(8),
    occ_village_other character varying(150),
    occ_village_other_kh character varying(150),
    occ_address_line character varying(150),
    occ_address_line_kh character varying(150),
    occ_postal_code character varying(15),
    occ_city character varying(150),
    occ_city_kh character varying(150) NOT NULL
);


ALTER TABLE public.bck_cbc_enquiry_consumers OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 22254)
-- Name: bck_cbc_enquiry_consumers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_enquiry_consumers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_enquiry_consumers_id_seq OWNER TO postgres;

--
-- TOC entry 5269 (class 0 OID 0)
-- Dependencies: 234
-- Name: bck_cbc_enquiry_consumers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_enquiry_consumers_id_seq OWNED BY public.bck_cbc_enquiry_consumers.id;


--
-- TOC entry 233 (class 1259 OID 22247)
-- Name: bck_cbc_enquiry_master; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_enquiry_master (
    id_cbc_enquiry character varying(35) NOT NULL,
    id_enq_type character varying(35),
    id_enq_product character varying(35),
    id_enq_act_type character varying(35),
    enq_no character varying(15),
    enq_reference character varying(35),
    no_of_application integer,
    enq_amount numeric(25,2),
    id_currency character varying(3),
    id_acquisition_request character varying(35),
    enq_datetime timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    id_enq_status character varying(35)
);


ALTER TABLE public.bck_cbc_enquiry_master OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 22351)
-- Name: bck_cbc_result_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_accounts (
    id bigint NOT NULL,
    id_consumer bigint NOT NULL,
    seq integer,
    creditor character varying(250),
    product character varying(35),
    group_reference character varying(100),
    account_number character varying(100),
    restructured_loan character varying(10),
    currency character varying(3),
    credit_limit numeric(25,2),
    issue_date character varying(10),
    product_expiry_date character varying(10),
    status character varying(10),
    close_date character varying(10),
    term integer,
    frequency character varying(10),
    instalment numeric(25,2),
    security character varying(35),
    current_balance numeric(25,2),
    overdue_balance numeric(25,2),
    last_amount_paid numeric(25,2),
    last_payment_date character varying(10),
    as_of_date character varying(10),
    next_due_date character varying(10),
    summary character varying(100),
    applicant character varying(35),
    loan_type character varying(35)
);


ALTER TABLE public.bck_cbc_result_accounts OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 22350)
-- Name: bck_cbc_result_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_accounts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_accounts_id_seq OWNER TO postgres;

--
-- TOC entry 5270 (class 0 OID 0)
-- Dependencies: 245
-- Name: bck_cbc_result_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_accounts_id_seq OWNED BY public.bck_cbc_result_accounts.id;


--
-- TOC entry 240 (class 1259 OID 22299)
-- Name: bck_cbc_result_additional_ids; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_additional_ids (
    id bigint NOT NULL,
    id_consumer bigint NOT NULL,
    seq integer,
    cid1 character varying(35),
    cid2 character varying(35),
    cid3 character varying(35),
    load_date character varying(10)
);


ALTER TABLE public.bck_cbc_result_additional_ids OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 22298)
-- Name: bck_cbc_result_additional_ids_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_additional_ids_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_additional_ids_id_seq OWNER TO postgres;

--
-- TOC entry 5271 (class 0 OID 0)
-- Dependencies: 239
-- Name: bck_cbc_result_additional_ids_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_additional_ids_id_seq OWNED BY public.bck_cbc_result_additional_ids.id;


--
-- TOC entry 242 (class 1259 OID 22315)
-- Name: bck_cbc_result_additional_names; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_additional_names (
    id bigint NOT NULL,
    id_consumer bigint NOT NULL,
    seq integer,
    c_nmfa character varying(150),
    c_nm1a character varying(150),
    c_nm2a character varying(150),
    c_nm3a character varying(150),
    c_nm7a character varying(150),
    c_nmfe character varying(150),
    c_nm1e character varying(150),
    c_nm2e character varying(150),
    c_nm3e character varying(150),
    c_nm7e character varying(150),
    load_date character varying(10)
);


ALTER TABLE public.bck_cbc_result_additional_names OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 22314)
-- Name: bck_cbc_result_additional_names_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_additional_names_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_additional_names_id_seq OWNER TO postgres;

--
-- TOC entry 5272 (class 0 OID 0)
-- Dependencies: 241
-- Name: bck_cbc_result_additional_names_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_additional_names_id_seq OWNED BY public.bck_cbc_result_additional_names.id;


--
-- TOC entry 248 (class 1259 OID 22369)
-- Name: bck_cbc_result_addresses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_addresses (
    id bigint NOT NULL,
    id_consumer bigint NOT NULL,
    seq integer,
    load_date character varying(10),
    address_type character varying(35),
    province character varying(10),
    district character varying(10),
    commune character varying(10),
    village character varying(10),
    house character varying(100),
    street character varying(100),
    country character varying(3)
);


ALTER TABLE public.bck_cbc_result_addresses OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 22368)
-- Name: bck_cbc_result_addresses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_addresses_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_addresses_id_seq OWNER TO postgres;

--
-- TOC entry 5273 (class 0 OID 0)
-- Dependencies: 247
-- Name: bck_cbc_result_addresses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_addresses_id_seq OWNED BY public.bck_cbc_result_addresses.id;


--
-- TOC entry 238 (class 1259 OID 22281)
-- Name: bck_cbc_result_consumers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_consumers (
    id bigint NOT NULL,
    id_cbc_enquiry character varying(35) NOT NULL,
    seq integer,
    capl character varying(35),
    cid1 character varying(35),
    cid2 character varying(35),
    cid3 character varying(10),
    pc_nmfa character varying(150),
    pc_nm1a character varying(150),
    pc_nmfe character varying(150),
    pc_nm1e character varying(150),
    pc_dob character varying(10),
    pc_plbc character varying(3),
    pc_plbp character varying(10),
    pc_plbd character varying(10),
    pc_plbcm character varying(10),
    pc_gender character varying(10),
    pc_marital_status character varying(10),
    pc_nationality character varying(3),
    pc_email character varying(150),
    ac_id1 character varying(35),
    ac_id2 character varying(35),
    ac_id3 character varying(35),
    ac_nmfa character varying(150),
    ac_nm1a character varying(150),
    ac_nm7a character varying(150),
    ac_nmfe character varying(150),
    ac_nm1e character varying(150),
    ac_nm7e character varying(150),
    ac_dob character varying(10),
    ac_plbc character varying(3),
    ac_plbp character varying(10),
    ac_plbd character varying(10),
    ac_plbcm character varying(10),
    ac_gender character varying(10),
    ac_marital_status character varying(10),
    ac_nationality character varying(3),
    ac_email character varying(150),
    advisory_text character varying(100)
);


ALTER TABLE public.bck_cbc_result_consumers OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 22280)
-- Name: bck_cbc_result_consumers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_consumers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_consumers_id_seq OWNER TO postgres;

--
-- TOC entry 5274 (class 0 OID 0)
-- Dependencies: 237
-- Name: bck_cbc_result_consumers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_consumers_id_seq OWNED BY public.bck_cbc_result_consumers.id;


--
-- TOC entry 250 (class 1259 OID 22385)
-- Name: bck_cbc_result_employers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_employers (
    id bigint NOT NULL,
    id_consumer bigint NOT NULL,
    seq integer,
    load_date character varying(10),
    employment_type character varying(35),
    self_employed character varying(10),
    occupation character varying(150),
    length_of_service integer,
    total_monthly_income numeric(25,2),
    currency character varying(3),
    employer_name character varying(250),
    address_type character varying(35),
    province character varying(10),
    district character varying(10),
    commune character varying(10),
    village character varying(10),
    country character varying(3)
);


ALTER TABLE public.bck_cbc_result_employers OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 22384)
-- Name: bck_cbc_result_employers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_employers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_employers_id_seq OWNER TO postgres;

--
-- TOC entry 5275 (class 0 OID 0)
-- Dependencies: 249
-- Name: bck_cbc_result_employers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_employers_id_seq OWNED BY public.bck_cbc_result_employers.id;


--
-- TOC entry 236 (class 1259 OID 22265)
-- Name: bck_cbc_result_master; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_master (
    id_cbc_enquiry character varying(35) NOT NULL,
    enquiry_type character varying(35),
    report_date character varying(10),
    enquiry_no character varying(35),
    product_type character varying(35),
    no_of_applicants integer,
    account_type character varying(35),
    enquiry_reference character varying(35),
    amount numeric(25,2),
    currency character varying(3),
    response_datetime timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_file_response character varying(35),
    disclaimer text
);


ALTER TABLE public.bck_cbc_result_master OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 22333)
-- Name: bck_cbc_result_previous_enquiries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_previous_enquiries (
    id bigint NOT NULL,
    id_consumer bigint NOT NULL,
    seq integer,
    enquiry_date character varying(10),
    enquirer character varying(250),
    enquiry_type character varying(35),
    account_type character varying(35),
    member_reference character varying(100),
    product character varying(35),
    amount numeric(25,2),
    currency character varying(3),
    applicant character varying(35),
    name_family_en character varying(150),
    name_given_en character varying(150),
    name_7_en character varying(150),
    name_family_kh character varying(150),
    name_given_kh character varying(150),
    name_7_kh character varying(150)
);


ALTER TABLE public.bck_cbc_result_previous_enquiries OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 22332)
-- Name: bck_cbc_result_previous_enquiries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_previous_enquiries_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_previous_enquiries_id_seq OWNER TO postgres;

--
-- TOC entry 5276 (class 0 OID 0)
-- Dependencies: 243
-- Name: bck_cbc_result_previous_enquiries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_previous_enquiries_id_seq OWNED BY public.bck_cbc_result_previous_enquiries.id;


--
-- TOC entry 254 (class 1259 OID 22429)
-- Name: bck_cbc_result_score; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_score (
    id_consumer bigint NOT NULL,
    score integer,
    score_card character varying(35),
    score_index integer,
    odds character varying(35),
    bad numeric(10,2),
    minimum integer,
    maximum integer,
    sc_error text
);


ALTER TABLE public.bck_cbc_result_score OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 22402)
-- Name: bck_cbc_result_summary; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_summary (
    id_consumer bigint NOT NULL,
    count_previous_enquiries integer,
    count_made_the_enquiry integer,
    count_accounts integer,
    count_accounts_normal integer,
    count_accounts_delinquent integer,
    count_accounts_closed integer,
    count_accounts_rejected integer,
    count_accounts_written_off integer,
    count_guaranteed_accounts integer,
    count_guaranteed_normal integer,
    count_guaranteed_delinquent integer,
    count_guaranteed_closed integer,
    count_guaranteed_rejected integer,
    count_guaranteed_written_off integer,
    eis_date character varying(10)
);


ALTER TABLE public.bck_cbc_result_summary OWNER TO postgres;

--
-- TOC entry 253 (class 1259 OID 22414)
-- Name: bck_cbc_result_totals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_cbc_result_totals (
    id bigint NOT NULL,
    id_consumer bigint NOT NULL,
    total_type character varying(35),
    seq integer,
    currency character varying(3),
    amount numeric(25,2)
);


ALTER TABLE public.bck_cbc_result_totals OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 22413)
-- Name: bck_cbc_result_totals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bck_cbc_result_totals_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bck_cbc_result_totals_id_seq OWNER TO postgres;

--
-- TOC entry 5277 (class 0 OID 0)
-- Dependencies: 252
-- Name: bck_cbc_result_totals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bck_cbc_result_totals_id_seq OWNED BY public.bck_cbc_result_totals.id;


--
-- TOC entry 230 (class 1259 OID 18916)
-- Name: bck_documents_upload; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bck_documents_upload (
    id_document character varying(50) NOT NULL,
    category_name character varying(50),
    linked_id character varying(50),
    application_id character varying(50),
    upload_datetime timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    origin_file_name character varying(500),
    origin_file_size character varying(35),
    origin_extension character varying(35)
);


ALTER TABLE public.bck_documents_upload OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 18931)
-- Name: custom_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.custom_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.custom_id_seq OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 18885)
-- Name: sys_branch; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sys_branch (
    id_branch character varying(35) NOT NULL,
    short_name character varying(15) NOT NULL,
    full_name character varying(100) NOT NULL
);


ALTER TABLE public.sys_branch OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 18893)
-- Name: sys_currency; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sys_currency (
    id_currency character varying(3) NOT NULL,
    full_name character varying(100) NOT NULL,
    symbol character varying(3),
    buy_rate numeric(25,2),
    sell_rate numeric(25,2),
    middle_rate numeric(25,2)
);


ALTER TABLE public.sys_currency OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 18874)
-- Name: sys_user; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sys_user (
    id_user character varying(35) NOT NULL,
    signon_name character varying(50) NOT NULL,
    full_name character varying(50) NOT NULL,
    user_password text NOT NULL
);


ALTER TABLE public.sys_user OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 18949)
-- Name: user_session; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_session (
    id_session uuid DEFAULT gen_random_uuid() NOT NULL,
    id_user character varying(35) NOT NULL,
    token_hash character(64) NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL
);


ALTER TABLE public.user_session OWNER TO postgres;

--
-- TOC entry 4996 (class 2604 OID 22258)
-- Name: bck_cbc_enquiry_consumers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_enquiry_consumers ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_enquiry_consumers_id_seq'::regclass);


--
-- TOC entry 5002 (class 2604 OID 22354)
-- Name: bck_cbc_result_accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_accounts ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_accounts_id_seq'::regclass);


--
-- TOC entry 4999 (class 2604 OID 22302)
-- Name: bck_cbc_result_additional_ids id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_ids ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_additional_ids_id_seq'::regclass);


--
-- TOC entry 5000 (class 2604 OID 22318)
-- Name: bck_cbc_result_additional_names id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_names ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_additional_names_id_seq'::regclass);


--
-- TOC entry 5003 (class 2604 OID 22372)
-- Name: bck_cbc_result_addresses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_addresses ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_addresses_id_seq'::regclass);


--
-- TOC entry 4998 (class 2604 OID 22284)
-- Name: bck_cbc_result_consumers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_consumers ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_consumers_id_seq'::regclass);


--
-- TOC entry 5004 (class 2604 OID 22388)
-- Name: bck_cbc_result_employers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_employers ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_employers_id_seq'::regclass);


--
-- TOC entry 5001 (class 2604 OID 22336)
-- Name: bck_cbc_result_previous_enquiries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_previous_enquiries ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_previous_enquiries_id_seq'::regclass);


--
-- TOC entry 5005 (class 2604 OID 22417)
-- Name: bck_cbc_result_totals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_totals ALTER COLUMN id SET DEFAULT nextval('public.bck_cbc_result_totals_id_seq'::regclass);


--
-- TOC entry 5237 (class 0 OID 18900)
-- Dependencies: 228
-- Data for Name: bck_acquisition; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_acquisition (id_acquisition, giving_name, full_name, giving_name_kh, full_name_kh, short_name, mnemonic, id_gender, birth_date, birth_village, birth_street, birth_house, current_village, current_street, current_house, current_postal_code, current_pin_address, occupation, total_monthly_income, id_nationality, legal_doc_name, legal_doc_no, legal_doc_holder_name, legal_doc_date_expire, legal_doc_issue_by) FROM stdin;
CAQ26345000002	CHHEM	RAKSMEY	ឆែម	រស្មី	CHHEM RAKSMEY	MCRA970211	MALE	1997-02-11	0102030405	N/A	N/A	02030405	N/A	N/A	12345	123456, 123456	IT	450.00	KHM	NATIONAL.ID.CARD	010123456789	CHHEM RAKSMEY	2030-12-31	GOVERMENT
\.


--
-- TOC entry 5238 (class 0 OID 18908)
-- Dependencies: 229
-- Data for Name: bck_acquisition_request; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_acquisition_request (id_acquisition_request, id_branch, id_dealer, id_officer, id_product, id_collat_type, collat_full_name, collat_issue_no, collat_issue_date, collat_market_value, collat_currency, collat_remark, req_amount, req_down_payment, req_currency, req_term, req_remark) FROM stdin;
LDR26345000003	KH0010002	DLR263450001	263450001	PRD-LOAN-MOVEABLE-CAR	MOVEABLE-CAR-PLAT-NO	TOYOTA PURISE YEAR 2026	ABC123456789	2026-09-12	45600.00	USD	TEST ADD COLLATERAL	40000.00	5600.00	USD	24	TEST CREATE NEW LOAN REQUEST
LDR26345000004	KH0010002	DLR263450001	263450001	PRD-LOAN-MOVEABLE-CAR	MOVEABLE-CAR-PLAT-NO	TOYOTA PURISE YEAR 2026	ABC123456789	2026-09-12	45600.00	USD	TEST ADD COLLATERAL	40000.00	5600.00	USD	24	TEST CREATE NEW LOAN REQUEST
\.


--
-- TOC entry 5244 (class 0 OID 22255)
-- Dependencies: 235
-- Data for Name: bck_cbc_enquiry_consumers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_enquiry_consumers (id, id_cbc_enquiry, id_acquisition, cons_id_applciation_type, cons_id_legal_type, cons_legal_no, cons_legal_date_expire, cons_id_gender, cons_id_marital_status, cons_id_nationlaity, cons_birth_date, cons_birth_id_country, cons_birth_id_province, cons_birth_id_district, cons_birth_id_commune, cons_family_name, cons_giving_name, cons_family_name_kh, cons_giving_name_kh, cons_email, cons_phone, adr_id_type, adr_id_country, adr_id_province, adr_id_district, adr_id_commune, adr_id_village, adr_village_other, adr_village_other_kh, adr_address_line, adr_address_line_kh, adr_postal_code, adr_city, adr_city_kh, occ_id_employment_type, occ_self_employed, occ_length_of_service, occ_occupation, occ_total_monthly_income, occ_id_currency, occ_employer_name, occ_id_employer_address_type, occ_id_country, occ_id_province, occ_id_district, occ_id_commune, occ_id_village, occ_village_other, occ_village_other_kh, occ_address_line, occ_address_line_kh, occ_postal_code, occ_city, occ_city_kh) FROM stdin;
1	CBC26345000042	CAQ26345000001				2030-12-28				2030-12-28																										1		506.00															
2	CBC26345000042	CAQ26345000002				2030-12-28				2030-12-28																										1		506.00															
3	CBC26345000043	CAQ26345000001				2030-12-28				2030-12-28																										1		506.00															
4	CBC26345000043	CAQ26345000002				2030-12-28				2030-12-28																										1		506.00															
\.


--
-- TOC entry 5242 (class 0 OID 22247)
-- Dependencies: 233
-- Data for Name: bck_cbc_enquiry_master; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_enquiry_master (id_cbc_enquiry, id_enq_type, id_enq_product, id_enq_act_type, enq_no, enq_reference, no_of_application, enq_amount, id_currency, id_acquisition_request, enq_datetime, id_enq_status) FROM stdin;
CBC26345000042	NA	PRD-LOAN-CAR	SINGLE		033-26356000001	1	34500.00	USD		2026-12-11 22:44:22.381523	\N
CBC26345000043	NA	PRD-LOAN-CAR	SINGLE		033-26356000001	1	34500.00	USD		2026-12-11 22:45:21.833798	\N
\.


--
-- TOC entry 5255 (class 0 OID 22351)
-- Dependencies: 246
-- Data for Name: bck_cbc_result_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_accounts (id, id_consumer, seq, creditor, product, group_reference, account_number, restructured_loan, currency, credit_limit, issue_date, product_expiry_date, status, close_date, term, frequency, instalment, security, current_balance, overdue_balance, last_amount_paid, last_payment_date, as_of_date, next_due_date, summary, applicant, loan_type) FROM stdin;
\.


--
-- TOC entry 5249 (class 0 OID 22299)
-- Dependencies: 240
-- Data for Name: bck_cbc_result_additional_ids; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_additional_ids (id, id_consumer, seq, cid1, cid2, cid3, load_date) FROM stdin;
\.


--
-- TOC entry 5251 (class 0 OID 22315)
-- Dependencies: 242
-- Data for Name: bck_cbc_result_additional_names; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_additional_names (id, id_consumer, seq, c_nmfa, c_nm1a, c_nm2a, c_nm3a, c_nm7a, c_nmfe, c_nm1e, c_nm2e, c_nm3e, c_nm7e, load_date) FROM stdin;
\.


--
-- TOC entry 5257 (class 0 OID 22369)
-- Dependencies: 248
-- Data for Name: bck_cbc_result_addresses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_addresses (id, id_consumer, seq, load_date, address_type, province, district, commune, village, house, street, country) FROM stdin;
\.


--
-- TOC entry 5247 (class 0 OID 22281)
-- Dependencies: 238
-- Data for Name: bck_cbc_result_consumers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_consumers (id, id_cbc_enquiry, seq, capl, cid1, cid2, cid3, pc_nmfa, pc_nm1a, pc_nmfe, pc_nm1e, pc_dob, pc_plbc, pc_plbp, pc_plbd, pc_plbcm, pc_gender, pc_marital_status, pc_nationality, pc_email, ac_id1, ac_id2, ac_id3, ac_nmfa, ac_nm1a, ac_nm7a, ac_nmfe, ac_nm1e, ac_nm7e, ac_dob, ac_plbc, ac_plbp, ac_plbd, ac_plbcm, ac_gender, ac_marital_status, ac_nationality, ac_email, advisory_text) FROM stdin;
\.


--
-- TOC entry 5259 (class 0 OID 22385)
-- Dependencies: 250
-- Data for Name: bck_cbc_result_employers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_employers (id, id_consumer, seq, load_date, employment_type, self_employed, occupation, length_of_service, total_monthly_income, currency, employer_name, address_type, province, district, commune, village, country) FROM stdin;
\.


--
-- TOC entry 5245 (class 0 OID 22265)
-- Dependencies: 236
-- Data for Name: bck_cbc_result_master; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_master (id_cbc_enquiry, enquiry_type, report_date, enquiry_no, product_type, no_of_applicants, account_type, enquiry_reference, amount, currency, response_datetime, id_file_response, disclaimer) FROM stdin;
CBC26345000042	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-12-11 22:44:22.415118	\N	\N
CBC26345000043	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-12-11 22:45:21.855707	\N	\N
\.


--
-- TOC entry 5253 (class 0 OID 22333)
-- Dependencies: 244
-- Data for Name: bck_cbc_result_previous_enquiries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_previous_enquiries (id, id_consumer, seq, enquiry_date, enquirer, enquiry_type, account_type, member_reference, product, amount, currency, applicant, name_family_en, name_given_en, name_7_en, name_family_kh, name_given_kh, name_7_kh) FROM stdin;
\.


--
-- TOC entry 5263 (class 0 OID 22429)
-- Dependencies: 254
-- Data for Name: bck_cbc_result_score; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_score (id_consumer, score, score_card, score_index, odds, bad, minimum, maximum, sc_error) FROM stdin;
\.


--
-- TOC entry 5260 (class 0 OID 22402)
-- Dependencies: 251
-- Data for Name: bck_cbc_result_summary; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_summary (id_consumer, count_previous_enquiries, count_made_the_enquiry, count_accounts, count_accounts_normal, count_accounts_delinquent, count_accounts_closed, count_accounts_rejected, count_accounts_written_off, count_guaranteed_accounts, count_guaranteed_normal, count_guaranteed_delinquent, count_guaranteed_closed, count_guaranteed_rejected, count_guaranteed_written_off, eis_date) FROM stdin;
\.


--
-- TOC entry 5262 (class 0 OID 22414)
-- Dependencies: 253
-- Data for Name: bck_cbc_result_totals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_cbc_result_totals (id, id_consumer, total_type, seq, currency, amount) FROM stdin;
\.


--
-- TOC entry 5239 (class 0 OID 18916)
-- Dependencies: 230
-- Data for Name: bck_documents_upload; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bck_documents_upload (id_document, category_name, linked_id, application_id, upload_datetime, origin_file_name, origin_file_size, origin_extension) FROM stdin;
ec51b855-9559-4e5f-8e11-d997165d7810				2026-12-11 18:33:57.0024	istockphoto-1334791513-2048x2048.jpg	148659	image/jpeg
cc40ca7e-b07a-498c-8899-abed1ad1ae77				2026-12-11 18:33:57.0024	videoblocks-january-2024_20_you-have-been-hacked_hlgz490f6_thumbnail-1080_08.png	1331037	image/png
efb254ee-e834-4f84-aebe-9f9fc2be260c				2026-12-11 18:34:51.015868	istockphoto-1334791513-2048x2048.jpg	148659	image/jpeg
f4d1bc83-fc4d-421a-a996-15fdeb88266c				2026-12-11 18:34:51.015868	videoblocks-january-2024_20_you-have-been-hacked_hlgz490f6_thumbnail-1080_08.png	1331037	image/png
f2323b22-9946-492f-9b3a-2cefe1fdbe25				2026-12-11 18:35:05.078129	istockphoto-1334791513-2048x2048.jpg	148659	image/jpeg
361e58fb-3a84-43f9-beb3-12885b0d3445				2026-12-11 18:35:05.078129	videoblocks-january-2024_20_you-have-been-hacked_hlgz490f6_thumbnail-1080_08.png	1331037	image/png
03fd1ee3-0d0f-4f54-b1ab-ebfbe081eff2				2026-12-11 18:35:27.704871	istockphoto-1334791513-2048x2048.jpg	148659	image/jpeg
3330684b-af5f-43f8-822b-102df306d151				2026-12-11 18:35:27.704871	videoblocks-january-2024_20_you-have-been-hacked_hlgz490f6_thumbnail-1080_08.png	1331037	image/png
a2ca0b44-f286-4934-b303-2e977b19b3de	LOAN.DOCS	LDR26345000004	LDR26345000004	2026-12-11 18:37:41.145864	istockphoto-1334791513-2048x2048.jpg	148659	image/jpeg
1993d445-4b54-49ed-9440-670bf953531d	LOAN.DOCS	LDR26345000004	LDR26345000004	2026-12-11 18:37:41.145864	videoblocks-january-2024_20_you-have-been-hacked_hlgz490f6_thumbnail-1080_08.png	1331037	image/png
0a87b467-4f6c-4731-992e-6ac3a6e3c6ff	LOAN.DOCS	LDR26345000004	LDR26345000004	2026-12-11 19:35:23.384998	istockphoto-1334791513-2048x2048.jpg	148659	image/jpeg
8ba8ef78-5155-466b-89c7-17c0d30f0e98	LOAN.DOCS	LDR26345000004	LDR26345000004	2026-12-11 19:35:23.384998	videoblocks-january-2024_20_you-have-been-hacked_hlgz490f6_thumbnail-1080_08.png	1331037	image/png
\.


--
-- TOC entry 5235 (class 0 OID 18885)
-- Dependencies: 226
-- Data for Name: sys_branch; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sys_branch (id_branch, short_name, full_name) FROM stdin;
KH001370c4d1e97	B0002	BRANCH 2
KH001f46e03cb6f	B0001	BRANCH 2
KH00156bef59f92	MB	MAIN BRANCH
KH001ff323a28b1	HO	HEAD OFFICE
\.


--
-- TOC entry 5236 (class 0 OID 18893)
-- Dependencies: 227
-- Data for Name: sys_currency; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sys_currency (id_currency, full_name, symbol, buy_rate, sell_rate, middle_rate) FROM stdin;
KHR	KHMER REIL	\N	\N	\N	\N
USD	UNITED STATE DOLLAR	\N	\N	\N	\N
\.


--
-- TOC entry 5234 (class 0 OID 18874)
-- Dependencies: 225
-- Data for Name: sys_user; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sys_user (id_user, signon_name, full_name, user_password) FROM stdin;
5fc0285c56dc9ac92fa1b0d57cdff4c5	demo1	user demo1	$2b$12$pVfL8C5FAgAayRdY9J2DV.JefF9Eb6evLsF4muMnP1fJUDV.MvN8a
ed0c9772e1a1fe141affaac1e73ac6d7	demo3	user demo3	$2b$12$7BNfgumijcxpei1LwdPU9.JCI49.iJSVsJNVdnA6//huV1mjZ4mUO
ab9a8ff68b5b4d2df6dccf14af219fd2	demo2	user demo2	$2b$12$i9bwgrEXfj9Yblv/2BWhfuxL5X1lPOJU7n9Vo5J7cw1Ucsv4didum
USR26345000006	demo4	user demo4	$2b$12$7M06ajd16SmA93MGWGOOmOO6H40r7qtVog730h2x4CsLnIl3MJLWO
\.


--
-- TOC entry 5241 (class 0 OID 18949)
-- Dependencies: 232
-- Data for Name: user_session; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_session (id_session, id_user, token_hash, is_active, created_at, expires_at) FROM stdin;
697a2bab-3a63-4549-aed2-44bd3a5e173a	5fc0285c56dc9ac92fa1b0d57cdff4c5	b66f4aa554be1924330540aa2cd1125935c3ecd77fceb213d8ec4aa3b3126d94	f	2026-12-11 18:22:50.159205+07	2026-12-11 18:27:50.159205+07
c847133f-5681-4ff2-8aab-7b6ac3356ab0	5fc0285c56dc9ac92fa1b0d57cdff4c5	88795edee9c4ed50d4db9469b1e7382b67617f267c09d5d8c933150ba7a228d7	f	2026-12-11 18:29:13.30307+07	2026-12-11 18:34:13.30307+07
6a8ee9f1-31df-45f9-a0e1-62aa995c0e40	5fc0285c56dc9ac92fa1b0d57cdff4c5	b4b5339b68a4862aa3076504a2ae489f283d9c249cda2f0c5a268e04a933a5c0	f	2026-12-11 18:36:54.148311+07	2026-12-11 18:41:54.148311+07
5b2f51f3-2241-4c69-b6d3-98e617dfbffd	5fc0285c56dc9ac92fa1b0d57cdff4c5	d93c524028a2e7945634c8b22ffe0a6eaa117876d9b4d26b3977127230c081c5	f	2026-12-11 18:41:45.304022+07	2026-12-11 18:46:45.304022+07
5e99bcd3-87f9-4883-a1bf-e08a0826d94a	5fc0285c56dc9ac92fa1b0d57cdff4c5	f3865b38cd734603d9c07c9bdb1e8dcad64c124ecb2a6503067b11526c1fcd94	f	2026-12-11 18:47:19.82105+07	2026-12-11 18:52:19.82105+07
5915ac65-1821-43c7-b062-4778926a3524	5fc0285c56dc9ac92fa1b0d57cdff4c5	19b03b752c97716bfe5e1cac8c65f27ce206aa0d980d31d26309af6775b71f4a	f	2026-12-11 19:05:31.408212+07	2026-12-11 19:10:31.408212+07
259b683d-8751-4652-a951-ea5b15855fe7	5fc0285c56dc9ac92fa1b0d57cdff4c5	fafad563386df09ee47854351c42c68e8d355fbd0139703af76eb0c8042eb1cc	f	2026-12-11 19:12:51.49541+07	2026-12-11 19:17:51.49541+07
06769193-934c-4fc8-8cb2-1171c98a768e	5fc0285c56dc9ac92fa1b0d57cdff4c5	755a5fe8df835ba3e0d1210f28031c19e3757dfd64c19c2e36b502f1e345d54f	f	2026-12-11 19:18:54.899958+07	2026-12-11 19:23:54.899958+07
c3c19e3c-0b44-4fa5-8370-bd00da98ad0c	5fc0285c56dc9ac92fa1b0d57cdff4c5	05cd5458243a58f93db6fa79c2915c0489ef169af8612b83ce744ef8dfef3a2f	f	2026-12-11 19:34:40.086625+07	2026-12-11 19:49:40.086625+07
840f957f-d6f5-4c2b-ae08-5aa503bdb48b	5fc0285c56dc9ac92fa1b0d57cdff4c5	c0709d357d43869c394fc9568bf066262c3a8ddef27904fd90b165bf74a27425	f	2026-12-11 20:39:07.362722+07	2026-12-11 20:54:07.362722+07
07f493df-b4d1-4725-8977-f2f42d4f9041	5fc0285c56dc9ac92fa1b0d57cdff4c5	d4b4e9bfbad3c59a1c7afc475a9b13fdbe2b1aac3ef62ba7067383b389f59a83	f	2026-12-11 20:56:55.037573+07	2026-12-11 21:11:55.037573+07
3fb6036d-73d8-4079-8c92-4eae73003834	5fc0285c56dc9ac92fa1b0d57cdff4c5	9a227850f201c778ffe33002fe4a5335dbf7c73680b4e6a4f0b50ff0f49420d2	f	2026-12-11 21:13:13.694936+07	2026-12-11 21:28:13.694936+07
ac305748-41fa-4e45-a7ec-34d865f9219a	5fc0285c56dc9ac92fa1b0d57cdff4c5	414b9994ee5d073148a0859f6fc1c1d6a6d307be610251cf30ca812d2afa7a3f	f	2026-12-11 21:30:17.057864+07	2026-12-11 21:45:17.057864+07
aec93c94-d646-4916-9f9a-eac8bc58a791	5fc0285c56dc9ac92fa1b0d57cdff4c5	8d5474c666c1fb0201459b08215073deb64e8a0a004f142de8a89267b3e9eafe	f	2026-12-11 21:41:39.671084+07	2026-12-11 21:56:39.671084+07
8816d783-6a5c-4bf9-b4c4-94900f0a670a	5fc0285c56dc9ac92fa1b0d57cdff4c5	0bb5a93e9ec2507258c50410f1198ae3fa11fad8c78773b58aa5178d5a73d912	f	2026-12-11 21:55:18.26595+07	2026-12-11 22:10:18.26595+07
aef54fe2-c673-4977-b7d0-1034687d2f57	5fc0285c56dc9ac92fa1b0d57cdff4c5	ec1308f6afb93c62a41ba9b3987d740943940b5b504b8a54a6cb21830f934fcb	f	2026-12-11 21:55:32.061024+07	2026-12-11 22:10:32.061024+07
b1a5318d-b03e-4016-b4ff-59001ff158a5	5fc0285c56dc9ac92fa1b0d57cdff4c5	2dd8b4163982d44a159aa6cec1d7b41fa16bf5031644db8d69ac5d9a582406c4	t	2026-12-11 22:34:18.000118+07	2026-12-11 22:49:18.000118+07
\.


--
-- TOC entry 5278 (class 0 OID 0)
-- Dependencies: 234
-- Name: bck_cbc_enquiry_consumers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_enquiry_consumers_id_seq', 4, true);


--
-- TOC entry 5279 (class 0 OID 0)
-- Dependencies: 245
-- Name: bck_cbc_result_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_accounts_id_seq', 1, false);


--
-- TOC entry 5280 (class 0 OID 0)
-- Dependencies: 239
-- Name: bck_cbc_result_additional_ids_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_additional_ids_id_seq', 1, false);


--
-- TOC entry 5281 (class 0 OID 0)
-- Dependencies: 241
-- Name: bck_cbc_result_additional_names_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_additional_names_id_seq', 1, false);


--
-- TOC entry 5282 (class 0 OID 0)
-- Dependencies: 247
-- Name: bck_cbc_result_addresses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_addresses_id_seq', 1, false);


--
-- TOC entry 5283 (class 0 OID 0)
-- Dependencies: 237
-- Name: bck_cbc_result_consumers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_consumers_id_seq', 1, false);


--
-- TOC entry 5284 (class 0 OID 0)
-- Dependencies: 249
-- Name: bck_cbc_result_employers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_employers_id_seq', 1, false);


--
-- TOC entry 5285 (class 0 OID 0)
-- Dependencies: 243
-- Name: bck_cbc_result_previous_enquiries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_previous_enquiries_id_seq', 1, false);


--
-- TOC entry 5286 (class 0 OID 0)
-- Dependencies: 252
-- Name: bck_cbc_result_totals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bck_cbc_result_totals_id_seq', 1, false);


--
-- TOC entry 5287 (class 0 OID 0)
-- Dependencies: 231
-- Name: custom_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.custom_id_seq', 43, true);


--
-- TOC entry 5013 (class 2606 OID 18907)
-- Name: bck_acquisition bck_acquisition_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_acquisition
    ADD CONSTRAINT bck_acquisition_pkey PRIMARY KEY (id_acquisition);


--
-- TOC entry 5015 (class 2606 OID 18915)
-- Name: bck_acquisition_request bck_acquisition_request_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_acquisition_request
    ADD CONSTRAINT bck_acquisition_request_pkey PRIMARY KEY (id_acquisition_request);


--
-- TOC entry 5026 (class 2606 OID 22264)
-- Name: bck_cbc_enquiry_consumers bck_cbc_enquiry_consumers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_enquiry_consumers
    ADD CONSTRAINT bck_cbc_enquiry_consumers_pkey PRIMARY KEY (id);


--
-- TOC entry 5024 (class 2606 OID 22253)
-- Name: bck_cbc_enquiry_master bck_cbc_enquiry_master_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_enquiry_master
    ADD CONSTRAINT bck_cbc_enquiry_master_pkey PRIMARY KEY (id_cbc_enquiry);


--
-- TOC entry 5046 (class 2606 OID 22362)
-- Name: bck_cbc_result_accounts bck_cbc_result_accounts_id_consumer_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_accounts
    ADD CONSTRAINT bck_cbc_result_accounts_id_consumer_seq_key UNIQUE (id_consumer, seq);


--
-- TOC entry 5048 (class 2606 OID 22360)
-- Name: bck_cbc_result_accounts bck_cbc_result_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_accounts
    ADD CONSTRAINT bck_cbc_result_accounts_pkey PRIMARY KEY (id);


--
-- TOC entry 5034 (class 2606 OID 22308)
-- Name: bck_cbc_result_additional_ids bck_cbc_result_additional_ids_id_consumer_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_ids
    ADD CONSTRAINT bck_cbc_result_additional_ids_id_consumer_seq_key UNIQUE (id_consumer, seq);


--
-- TOC entry 5036 (class 2606 OID 22306)
-- Name: bck_cbc_result_additional_ids bck_cbc_result_additional_ids_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_ids
    ADD CONSTRAINT bck_cbc_result_additional_ids_pkey PRIMARY KEY (id);


--
-- TOC entry 5038 (class 2606 OID 22326)
-- Name: bck_cbc_result_additional_names bck_cbc_result_additional_names_id_consumer_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_names
    ADD CONSTRAINT bck_cbc_result_additional_names_id_consumer_seq_key UNIQUE (id_consumer, seq);


--
-- TOC entry 5040 (class 2606 OID 22324)
-- Name: bck_cbc_result_additional_names bck_cbc_result_additional_names_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_names
    ADD CONSTRAINT bck_cbc_result_additional_names_pkey PRIMARY KEY (id);


--
-- TOC entry 5050 (class 2606 OID 22378)
-- Name: bck_cbc_result_addresses bck_cbc_result_addresses_id_consumer_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_addresses
    ADD CONSTRAINT bck_cbc_result_addresses_id_consumer_seq_key UNIQUE (id_consumer, seq);


--
-- TOC entry 5052 (class 2606 OID 22376)
-- Name: bck_cbc_result_addresses bck_cbc_result_addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_addresses
    ADD CONSTRAINT bck_cbc_result_addresses_pkey PRIMARY KEY (id);


--
-- TOC entry 5030 (class 2606 OID 22292)
-- Name: bck_cbc_result_consumers bck_cbc_result_consumers_id_cbc_enquiry_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_consumers
    ADD CONSTRAINT bck_cbc_result_consumers_id_cbc_enquiry_seq_key UNIQUE (id_cbc_enquiry, seq);


--
-- TOC entry 5032 (class 2606 OID 22290)
-- Name: bck_cbc_result_consumers bck_cbc_result_consumers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_consumers
    ADD CONSTRAINT bck_cbc_result_consumers_pkey PRIMARY KEY (id);


--
-- TOC entry 5054 (class 2606 OID 22396)
-- Name: bck_cbc_result_employers bck_cbc_result_employers_id_consumer_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_employers
    ADD CONSTRAINT bck_cbc_result_employers_id_consumer_seq_key UNIQUE (id_consumer, seq);


--
-- TOC entry 5056 (class 2606 OID 22394)
-- Name: bck_cbc_result_employers bck_cbc_result_employers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_employers
    ADD CONSTRAINT bck_cbc_result_employers_pkey PRIMARY KEY (id);


--
-- TOC entry 5028 (class 2606 OID 22274)
-- Name: bck_cbc_result_master bck_cbc_result_master_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_master
    ADD CONSTRAINT bck_cbc_result_master_pkey PRIMARY KEY (id_cbc_enquiry);


--
-- TOC entry 5042 (class 2606 OID 22344)
-- Name: bck_cbc_result_previous_enquiries bck_cbc_result_previous_enquiries_id_consumer_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_previous_enquiries
    ADD CONSTRAINT bck_cbc_result_previous_enquiries_id_consumer_seq_key UNIQUE (id_consumer, seq);


--
-- TOC entry 5044 (class 2606 OID 22342)
-- Name: bck_cbc_result_previous_enquiries bck_cbc_result_previous_enquiries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_previous_enquiries
    ADD CONSTRAINT bck_cbc_result_previous_enquiries_pkey PRIMARY KEY (id);


--
-- TOC entry 5064 (class 2606 OID 22436)
-- Name: bck_cbc_result_score bck_cbc_result_score_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_score
    ADD CONSTRAINT bck_cbc_result_score_pkey PRIMARY KEY (id_consumer);


--
-- TOC entry 5058 (class 2606 OID 22407)
-- Name: bck_cbc_result_summary bck_cbc_result_summary_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_summary
    ADD CONSTRAINT bck_cbc_result_summary_pkey PRIMARY KEY (id_consumer);


--
-- TOC entry 5060 (class 2606 OID 22423)
-- Name: bck_cbc_result_totals bck_cbc_result_totals_id_consumer_total_type_seq_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_totals
    ADD CONSTRAINT bck_cbc_result_totals_id_consumer_total_type_seq_key UNIQUE (id_consumer, total_type, seq);


--
-- TOC entry 5062 (class 2606 OID 22421)
-- Name: bck_cbc_result_totals bck_cbc_result_totals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_totals
    ADD CONSTRAINT bck_cbc_result_totals_pkey PRIMARY KEY (id);


--
-- TOC entry 5017 (class 2606 OID 18924)
-- Name: bck_documents_upload bck_documents_upload_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_documents_upload
    ADD CONSTRAINT bck_documents_upload_pkey PRIMARY KEY (id_document);


--
-- TOC entry 5009 (class 2606 OID 18892)
-- Name: sys_branch sys_branch_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sys_branch
    ADD CONSTRAINT sys_branch_pkey PRIMARY KEY (id_branch);


--
-- TOC entry 5011 (class 2606 OID 18899)
-- Name: sys_currency sys_currency_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sys_currency
    ADD CONSTRAINT sys_currency_pkey PRIMARY KEY (id_currency);


--
-- TOC entry 5007 (class 2606 OID 18884)
-- Name: sys_user sys_user_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sys_user
    ADD CONSTRAINT sys_user_pkey PRIMARY KEY (id_user);


--
-- TOC entry 5020 (class 2606 OID 18962)
-- Name: user_session user_session_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT user_session_pkey PRIMARY KEY (id_session);


--
-- TOC entry 5022 (class 2606 OID 18964)
-- Name: user_session user_session_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT user_session_token_hash_key UNIQUE (token_hash);


--
-- TOC entry 5018 (class 1259 OID 18970)
-- Name: user_session_one_active_per_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX user_session_one_active_per_user ON public.user_session USING btree (id_user) WHERE (is_active = true);


--
-- TOC entry 5078 (class 2620 OID 18976)
-- Name: bck_acquisition tg_bck_acquisition_bi; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER tg_bck_acquisition_bi BEFORE INSERT ON public.bck_acquisition FOR EACH ROW EXECUTE FUNCTION public.fn_tg_bck_acquisition_bi();


--
-- TOC entry 5079 (class 2620 OID 18933)
-- Name: bck_acquisition_request tg_bck_acquisition_request_bi; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER tg_bck_acquisition_request_bi BEFORE INSERT ON public.bck_acquisition_request FOR EACH ROW EXECUTE FUNCTION public.fn_tg_bck_acquisition_request_bi();


--
-- TOC entry 5080 (class 2620 OID 22443)
-- Name: bck_cbc_enquiry_master tg_fn_bck_cbc_enquiry_master_bi; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER tg_fn_bck_cbc_enquiry_master_bi BEFORE INSERT ON public.bck_cbc_enquiry_master FOR EACH ROW EXECUTE FUNCTION public.fn_bck_cbc_enquiry_master_bi();


--
-- TOC entry 5077 (class 2620 OID 19457)
-- Name: sys_user tg_fn_tg_sys_user_bi; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER tg_fn_tg_sys_user_bi BEFORE INSERT ON public.sys_user FOR EACH ROW EXECUTE FUNCTION public.fn_tg_sys_user_bi();


--
-- TOC entry 5071 (class 2606 OID 22363)
-- Name: bck_cbc_result_accounts bck_cbc_result_accounts_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_accounts
    ADD CONSTRAINT bck_cbc_result_accounts_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5068 (class 2606 OID 22309)
-- Name: bck_cbc_result_additional_ids bck_cbc_result_additional_ids_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_ids
    ADD CONSTRAINT bck_cbc_result_additional_ids_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5069 (class 2606 OID 22327)
-- Name: bck_cbc_result_additional_names bck_cbc_result_additional_names_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_additional_names
    ADD CONSTRAINT bck_cbc_result_additional_names_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5072 (class 2606 OID 22379)
-- Name: bck_cbc_result_addresses bck_cbc_result_addresses_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_addresses
    ADD CONSTRAINT bck_cbc_result_addresses_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5067 (class 2606 OID 22293)
-- Name: bck_cbc_result_consumers bck_cbc_result_consumers_id_cbc_enquiry_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_consumers
    ADD CONSTRAINT bck_cbc_result_consumers_id_cbc_enquiry_fkey FOREIGN KEY (id_cbc_enquiry) REFERENCES public.bck_cbc_result_master(id_cbc_enquiry) ON DELETE CASCADE;


--
-- TOC entry 5073 (class 2606 OID 22397)
-- Name: bck_cbc_result_employers bck_cbc_result_employers_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_employers
    ADD CONSTRAINT bck_cbc_result_employers_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5066 (class 2606 OID 22275)
-- Name: bck_cbc_result_master bck_cbc_result_master_id_cbc_enquiry_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_master
    ADD CONSTRAINT bck_cbc_result_master_id_cbc_enquiry_fkey FOREIGN KEY (id_cbc_enquiry) REFERENCES public.bck_cbc_enquiry_master(id_cbc_enquiry) ON DELETE CASCADE;


--
-- TOC entry 5070 (class 2606 OID 22345)
-- Name: bck_cbc_result_previous_enquiries bck_cbc_result_previous_enquiries_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_previous_enquiries
    ADD CONSTRAINT bck_cbc_result_previous_enquiries_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5076 (class 2606 OID 22437)
-- Name: bck_cbc_result_score bck_cbc_result_score_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_score
    ADD CONSTRAINT bck_cbc_result_score_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5074 (class 2606 OID 22408)
-- Name: bck_cbc_result_summary bck_cbc_result_summary_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_summary
    ADD CONSTRAINT bck_cbc_result_summary_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5075 (class 2606 OID 22424)
-- Name: bck_cbc_result_totals bck_cbc_result_totals_id_consumer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bck_cbc_result_totals
    ADD CONSTRAINT bck_cbc_result_totals_id_consumer_fkey FOREIGN KEY (id_consumer) REFERENCES public.bck_cbc_result_consumers(id) ON DELETE CASCADE;


--
-- TOC entry 5065 (class 2606 OID 18965)
-- Name: user_session user_session_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT user_session_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.sys_user(id_user) ON DELETE CASCADE;


-- Completed on 2026-12-11 23:07:59

--
-- PostgreSQL database dump complete
--

\unrestrict qP7JFIe8mSiUj7klUMoLD2MtRtSxdFQsqb6X7BNVM4O9vHL4dsgtTSpV7JI3HSp

