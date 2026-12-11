

DROP TABLE IF EXISTS sys_user ;
CREATE TABLE sys_user (
	id_user CHARACTER VARYING(35) PRIMARY KEY,
	signon_name CHARACTER VARYING(50) NOT NULL,
	full_name CHARACTER VARYING(50) NOT NULL,
	user_password TEXT NOT NULL
);

DROP TABLE IF EXISTS sys_branch CASCADE;
CREATE TABLE sys_branch (
	id_branch CHARACTER VARYING(35) PRIMARY KEY,
	short_name CHARACTER VARYING(15) NOT NULL,
	full_name CHARACTER VARYING(100) NOT NULL
);

DROP TABLE IF EXISTS sys_currency CASCADE;
CREATE TABLE sys_currency (
	id_currency CHARACTER VARYING(3) PRIMARY KEY,
	full_name CHARACTER VARYING(100) NOT NULL,
	symbol CHARACTER VARYING(3) NULL,
	buy_rate NUMERIC(25, 2) NULL,
	sell_rate NUMERIC(25, 2) NULL,
	middle_rate NUMERIC(25, 2) NULL
);

DROP TABLE IF EXISTS bck_acquisition CASCADE;
CREATE TABLE bck_acquisition (
	id_acquisition CHARACTER VARYING(35) PRIMARY KEY,
	giving_name CHARACTER VARYING(100) NULL,
	full_name CHARACTER VARYING(100) NULL,
	giving_name_kh CHARACTER VARYING(100) NULL,
	full_name_kh CHARACTER VARYING(100) NULL,
	short_name CHARACTER VARYING(100) NULL,
	mnemonic CHARACTER VARYING(15) NULL,
	id_gender CHARACTER VARYING(35) NULL,
	birth_date DATE NULL,
	birth_village CHARACTER VARYING(35) NULL,
	birth_street CHARACTER VARYING(100) NULL,
	birth_house CHARACTER VARYING(100) NULL,
	current_village CHARACTER VARYING(35) NULL,
	current_street CHARACTER VARYING(100) NULL,
	current_house CHARACTER VARYING(100) NULL,
	current_postal_code CHARACTER VARYING(15) NULL,
	current_pin_address CHARACTER VARYING(50) NULL,
	occupation CHARACTER VARYING(100) NULL,
	total_monthly_income NUMERIC(25, 2) NULL,
	id_nationality CHARACTER VARYING(35) NULL,
	legal_doc_name CHARACTER VARYING(35) NULL,
	legal_doc_no CHARACTER VARYING(35) NULL,
	legal_doc_holder_name CHARACTER VARYING(150) NULL,
	legal_doc_date_expire DATE NULL,
	legal_doc_issue_by CHARACTER VARYING(35) NULL
);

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



DROP TABLE IF EXISTS bck_documents_upload CASCADE;
CREATE TABLE bck_documents_upload (
	id_document CHARACTER VARYING(50) PRIMARY KEY,
	category_name CHARACTER VARYING(50) NULL,
	linked_id CHARACTER VARYING(50) NULL,
	application_id CHARACTER VARYING(50) NULL,
	upload_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	origin_file_name CHARACTER VARYING(500) NULL,
	origin_file_size CHARACTER VARYING(35) NULL,
	origin_extension CHARACTER VARYING(35) NULL
);

