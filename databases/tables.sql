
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

DROP TABLE IF EXISTS bck_cbc_enquiry_master ;
CREATE TABLE bck_cbc_enquiry_master (
	id_cbc_enquiry CHARACTER VARYING(35) PRIMARY KEY,
	id_enq_type CHARACTER VARYING(35) NOT NULL,
	id_enq_product CHARACTER VARYING(35) NOT NULL,
	id_enq_act_type CHARACTER VARYING(35) NOT NULL,
	enq_no CHARACTER VARYING(15) NULL,
	enq_reference CHARACTER VARYING(35) NULL,
	no_of_application INT NOT NULL,
	enq_amount NUMERIC(25, 2) NOT NULL,
	id_currency CHARACTER VARYING(3) NOT NULL,
	id_acquisition_request CHARACTER VARYING(35) NULL,
	enq_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	id_enq_status CHARACTER VARYING(35) NULL
);

DROP TABLE IF EXISTS bck_cbc_enquiry_consumers ;
CREATE TABLE bck_cbc_enquiry_consumers (
	id SERIAL  PRIMARY KEY,
	id_cbc_enquiry CHARACTER VARYING(35) NOT NULL,
	id_acquisition CHARACTER VARYING(35) NULL,
	cons_id_applciation_type CHARACTER VARYING(35) NOT NULL,
	cons_id_legal_type CHARACTER VARYING(35) NOT NULL,
	cons_legal_no CHARACTER VARYING(35) NOT NULL,
	cons_legal_date_expire DATE NOT NULL,
	cons_id_gender CHARACTER VARYING(35) NOT NULL,
	cons_id_marital_status CHARACTER VARYING(35) NOT NULL,
	cons_id_nationlaity CHARACTER VARYING(3) NOT NULL,
	cons_birth_date DATE NOT NULL,
	cons_birth_id_country CHARACTER VARYING(3) NOT NULL,
	cons_birth_id_province CHARACTER VARYING(2) NOT NULL,
	cons_birth_id_district CHARACTER VARYING(4) NOT NULL,
	cons_birth_id_commune CHARACTER VARYING(6) NOT NULL,
	cons_family_name CHARACTER VARYING(150) NOT NULL,
	cons_giving_name CHARACTER VARYING(150) NOT NULL,
	cons_family_name_kh CHARACTER VARYING(150) NOT NULL,
	cons_giving_name_kh CHARACTER VARYING(150) NOT NULL,
	cons_email CHARACTER VARYING(100) NOT NULL,
	cons_phone CHARACTER VARYING(25) NOT NULL,
	adr_id_type CHARACTER VARYING(35) NOT NULL,
	adr_id_country CHARACTER VARYING(3) NOT NULL,
	adr_id_province CHARACTER VARYING(2) NOT NULL,
	adr_id_district CHARACTER VARYING(4) NOT NULL,
	adr_id_commune CHARACTER VARYING(6) NOT NULL,
	adr_id_village CHARACTER VARYING(8) NOT NULL,
	adr_village_other CHARACTER VARYING(150) NOT NULL,
	adr_village_other_kh CHARACTER VARYING(150) NOT NULL,
	adr_address_line CHARACTER VARYING(150) NOT NULL,
	adr_address_line_kh CHARACTER VARYING(150) NOT NULL,
	adr_postal_code CHARACTER VARYING(15) NOT NULL,
	adr_city CHARACTER VARYING(150) NOT NULL,
	adr_city_kh CHARACTER VARYING(150) NOT NULL,
	occ_id_employment_type CHARACTER VARYING(35) NOT NULL,
	occ_self_employed CHARACTER VARYING(35) NOT NULL,
	occ_length_of_service INT NOT NULL,
	occ_occupation CHARACTER VARYING(150) NOT NULL,
	occ_total_monthly_income NUMERIC(25, 2) NOT NULL,
	occ_id_currency CHARACTER VARYING(3) NOT NULL,
	occ_employer_name CHARACTER VARYING(150) NOT NULL,
	occ_id_employer_address_type CHARACTER VARYING(35) NOT NULL,
	occ_id_country CHARACTER VARYING(3) NOT NULL,
	occ_id_province CHARACTER VARYING(3) NOT NULL,
	occ_id_district CHARACTER VARYING(4) NOT NULL,
	occ_id_commune CHARACTER VARYING(6) NOT NULL,
	occ_id_village CHARACTER VARYING(8) NOT NULL,
	occ_village_other CHARACTER VARYING(150) NOT NULL,
	occ_village_other_kh CHARACTER VARYING(150) NOT NULL,
	occ_address_line CHARACTER VARYING(150) NOT NULL,
	occ_address_line_kh CHARACTER VARYING(150) NOT NULL,
	occ_postal_code CHARACTER VARYING(15) NOT NULL,
	occ_city CHARACTER VARYING(150) NOT NULL,
	occ_city_kh CHARACTER VARYING(150) NOT NULL
);


