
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


DROP TABLE IF EXISTS bck_cbc_enquiry_master CASCADE;
CREATE TABLE bck_cbc_enquiry_master (
	id_cbc_enquiry CHARACTER VARYING(35) PRIMARY KEY,
	id_enq_type CHARACTER VARYING(35) NULL,
	id_enq_product CHARACTER VARYING(35) NULL,
	id_enq_act_type CHARACTER VARYING(35) NULL,
	enq_no CHARACTER VARYING(15) NULL,
	enq_reference CHARACTER VARYING(35) NULL,
	no_of_application INT NULL,
	enq_amount NUMERIC(25, 2) NULL,
	id_currency CHARACTER VARYING(3) NULL,
	id_acquisition_request CHARACTER VARYING(35) NULL,
	enq_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	id_enq_status CHARACTER VARYING(35) NULL
);

DROP TABLE IF EXISTS bck_cbc_enquiry_consumers CASCADE;
CREATE TABLE bck_cbc_enquiry_consumers (
	id SERIAL  PRIMARY KEY,
	id_cbc_enquiry CHARACTER VARYING(35) NULL,
	id_acquisition CHARACTER VARYING(35) NULL,
	cons_id_applciation_type CHARACTER VARYING(35) NULL,
	cons_id_legal_type CHARACTER VARYING(35) NULL,
	cons_legal_no CHARACTER VARYING(35) NULL,
	cons_legal_date_expire DATE NULL,
	cons_id_gender CHARACTER VARYING(35) NULL,
	cons_id_marital_status CHARACTER VARYING(35) NULL,
	cons_id_nationlaity CHARACTER VARYING(3) NULL,
	cons_birth_date DATE NULL,
	cons_birth_id_country CHARACTER VARYING(3) NULL,
	cons_birth_id_province CHARACTER VARYING(2) NULL,
	cons_birth_id_district CHARACTER VARYING(4) NULL,
	cons_birth_id_commune CHARACTER VARYING(6) NULL,
	cons_family_name CHARACTER VARYING(150) NULL,
	cons_giving_name CHARACTER VARYING(150) NULL,
	cons_family_name_kh CHARACTER VARYING(150) NULL,
	cons_giving_name_kh CHARACTER VARYING(150) NULL,
	cons_email CHARACTER VARYING(100) NULL,
	cons_phone CHARACTER VARYING(25) NULL,
	adr_id_type CHARACTER VARYING(35) NULL,
	adr_id_country CHARACTER VARYING(3) NULL,
	adr_id_province CHARACTER VARYING(2) NULL,
	adr_id_district CHARACTER VARYING(4) NULL,
	adr_id_commune CHARACTER VARYING(6) NULL,
	adr_id_village CHARACTER VARYING(8) NULL,
	adr_village_other CHARACTER VARYING(150) NULL,
	adr_village_other_kh CHARACTER VARYING(150) NULL,
	adr_address_line CHARACTER VARYING(150) NULL,
	adr_address_line_kh CHARACTER VARYING(150) NULL,
	adr_postal_code CHARACTER VARYING(15) NULL,
	adr_city CHARACTER VARYING(150) NULL,
	adr_city_kh CHARACTER VARYING(150) NULL,
	occ_id_employment_type CHARACTER VARYING(35) NULL,
	occ_self_employed CHARACTER VARYING(35) NULL,
	occ_length_of_service INT NULL,
	occ_occupation CHARACTER VARYING(150) NULL,
	occ_total_monthly_income NUMERIC(25, 2) NULL,
	occ_id_currency CHARACTER VARYING(3) NULL,
	occ_employer_name CHARACTER VARYING(150) NULL,
	occ_id_employer_address_type CHARACTER VARYING(35) NULL,
	occ_id_country CHARACTER VARYING(3) NULL,
	occ_id_province CHARACTER VARYING(3) NULL,
	occ_id_district CHARACTER VARYING(4) NULL,
	occ_id_commune CHARACTER VARYING(6) NULL,
	occ_id_village CHARACTER VARYING(8) NULL,
	occ_village_other CHARACTER VARYING(150) NULL,
	occ_village_other_kh CHARACTER VARYING(150) NULL,
	occ_address_line CHARACTER VARYING(150) NULL,
	occ_address_line_kh CHARACTER VARYING(150) NULL,
	occ_postal_code CHARACTER VARYING(15) NULL,
	occ_city CHARACTER VARYING(150) NULL,
	occ_city_kh CHARACTER VARYING(150) NOT NULL
);


DROP TABLE IF EXISTS bck_cbc_result_master CASCADE;
CREATE TABLE bck_cbc_result_master (
	id_cbc_enquiry CHARACTER VARYING(35) PRIMARY KEY REFERENCES bck_cbc_enquiry_master(id_cbc_enquiry) ON DELETE CASCADE,
	enquiry_type CHARACTER VARYING(35) NULL,
	report_date CHARACTER VARYING(10) NULL,
	enquiry_no CHARACTER VARYING(35) NULL,
	product_type CHARACTER VARYING(35) NULL,
	no_of_applicants INTEGER NULL,
	account_type CHARACTER VARYING(35) NULL,
	enquiry_reference CHARACTER VARYING(35) NULL,
	amount NUMERIC(25, 2) NULL,
	currency CHARACTER VARYING(3) NULL,
	response_datetime TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	id_file_response CHARACTER VARYING(35) NULL,
	disclaimer TEXT NULL
);

DROP TABLE IF EXISTS bck_cbc_result_consumers CASCADE;
CREATE TABLE bck_cbc_result_consumers (
	id BIGSERIAL PRIMARY KEY,
	id_cbc_enquiry CHARACTER VARYING(35) NOT NULL REFERENCES bck_cbc_result_master(id_cbc_enquiry) ON DELETE CASCADE,
	seq INTEGER NULL,
	capl CHARACTER VARYING(35) NULL,
	cid1 CHARACTER VARYING(35) NULL,
	cid2 CHARACTER VARYING(35) NULL,
	cid3 CHARACTER VARYING(10) NULL,
	pc_nmfa CHARACTER VARYING(150) NULL,
	pc_nm1a CHARACTER VARYING(150) NULL,
	pc_nmfe CHARACTER VARYING(150) NULL,
	pc_nm1e CHARACTER VARYING(150) NULL,
	pc_dob CHARACTER VARYING(10) NULL,
	pc_plbc CHARACTER VARYING(3) NULL,
	pc_plbp CHARACTER VARYING(10) NULL,
	pc_plbd CHARACTER VARYING(10) NULL,
	pc_plbcm CHARACTER VARYING(10) NULL,
	pc_gender CHARACTER VARYING(10) NULL,
	pc_marital_status CHARACTER VARYING(10) NULL,
	pc_nationality CHARACTER VARYING(3) NULL,
	pc_email CHARACTER VARYING(150) NULL,
	ac_id1 CHARACTER VARYING(35) NULL,
	ac_id2 CHARACTER VARYING(35) NULL,
	ac_id3 CHARACTER VARYING(35) NULL,
	ac_nmfa CHARACTER VARYING(150) NULL,
	ac_nm1a CHARACTER VARYING(150) NULL,
	ac_nm7a CHARACTER VARYING(150) NULL,
	ac_nmfe CHARACTER VARYING(150) NULL,
	ac_nm1e CHARACTER VARYING(150) NULL,
	ac_nm7e CHARACTER VARYING(150) NULL,
	ac_dob CHARACTER VARYING(10) NULL,
	ac_plbc CHARACTER VARYING(3) NULL,
	ac_plbp CHARACTER VARYING(10) NULL,
	ac_plbd CHARACTER VARYING(10) NULL,
	ac_plbcm CHARACTER VARYING(10) NULL,
	ac_gender CHARACTER VARYING(10) NULL,
	ac_marital_status CHARACTER VARYING(10) NULL,
	ac_nationality CHARACTER VARYING(3) NULL,
	ac_email CHARACTER VARYING(150) NULL,
	advisory_text CHARACTER VARYING(100) NULL,
	UNIQUE (id_cbc_enquiry, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_additional_ids CASCADE;
CREATE TABLE bck_cbc_result_additional_ids (
	id BIGSERIAL PRIMARY KEY,
	id_consumer BIGINT NOT NULL REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	seq INTEGER NULL,
	cid1 CHARACTER VARYING(35) NULL,
	cid2 CHARACTER VARYING(35) NULL,
	cid3 CHARACTER VARYING(35) NULL,
	load_date CHARACTER VARYING(10) NULL,
	UNIQUE (id_consumer, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_additional_names CASCADE;
CREATE TABLE bck_cbc_result_additional_names (
	id BIGSERIAL PRIMARY KEY,
	id_consumer BIGINT NOT NULL REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	seq INTEGER NULL,
	c_nmfa CHARACTER VARYING(150) NULL,
	c_nm1a CHARACTER VARYING(150) NULL,
	c_nm2a CHARACTER VARYING(150) NULL,
	c_nm3a CHARACTER VARYING(150) NULL,
	c_nm7a CHARACTER VARYING(150) NULL,
	c_nmfe CHARACTER VARYING(150) NULL,
	c_nm1e CHARACTER VARYING(150) NULL,
	c_nm2e CHARACTER VARYING(150) NULL,
	c_nm3e CHARACTER VARYING(150) NULL,
	c_nm7e CHARACTER VARYING(150) NULL,
	load_date CHARACTER VARYING(10) NULL,
	UNIQUE (id_consumer, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_previous_enquiries CASCADE;
CREATE TABLE bck_cbc_result_previous_enquiries (
	id BIGSERIAL PRIMARY KEY,
	id_consumer BIGINT NOT NULL REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	seq INTEGER NULL,
	enquiry_date CHARACTER VARYING(10) NULL,
	enquirer CHARACTER VARYING(250) NULL,
	enquiry_type CHARACTER VARYING(35) NULL,
	account_type CHARACTER VARYING(35) NULL,
	member_reference CHARACTER VARYING(100) NULL,
	product CHARACTER VARYING(35) NULL,
	amount NUMERIC(25, 2) NULL,
	currency CHARACTER VARYING(3) NULL,
	applicant CHARACTER VARYING(35) NULL,
	name_family_en CHARACTER VARYING(150) NULL,
	name_given_en CHARACTER VARYING(150) NULL,
	name_7_en CHARACTER VARYING(150) NULL,
	name_family_kh CHARACTER VARYING(150) NULL,
	name_given_kh CHARACTER VARYING(150) NULL,
	name_7_kh CHARACTER VARYING(150) NULL,
	UNIQUE (id_consumer, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_accounts CASCADE;
CREATE TABLE bck_cbc_result_accounts (
	id BIGSERIAL PRIMARY KEY,
	id_consumer BIGINT NOT NULL REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	seq INTEGER NULL,
	creditor CHARACTER VARYING(250) NULL,
	product CHARACTER VARYING(35) NULL,
	group_reference CHARACTER VARYING(100) NULL,
	account_number CHARACTER VARYING(100) NULL,
	restructured_loan CHARACTER VARYING(10) NULL,
	currency CHARACTER VARYING(3) NULL,
	credit_limit NUMERIC(25, 2) NULL,
	issue_date CHARACTER VARYING(10) NULL,
	product_expiry_date CHARACTER VARYING(10) NULL,
	status CHARACTER VARYING(10) NULL,
	close_date CHARACTER VARYING(10) NULL,
	term INTEGER NULL,
	frequency CHARACTER VARYING(10) NULL,
	instalment NUMERIC(25, 2) NULL,
	security CHARACTER VARYING(35) NULL,
	current_balance NUMERIC(25, 2) NULL,
	overdue_balance NUMERIC(25, 2) NULL,
	last_amount_paid NUMERIC(25, 2) NULL,
	last_payment_date CHARACTER VARYING(10) NULL,
	as_of_date CHARACTER VARYING(10) NULL,
	next_due_date CHARACTER VARYING(10) NULL,
	summary CHARACTER VARYING(100) NULL,
	applicant CHARACTER VARYING(35) NULL,
	loan_type CHARACTER VARYING(35) NULL,
	UNIQUE (id_consumer, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_addresses CASCADE;
CREATE TABLE bck_cbc_result_addresses (
	id BIGSERIAL PRIMARY KEY,
	id_consumer BIGINT NOT NULL REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	seq INTEGER NULL,
	load_date CHARACTER VARYING(10) NULL,
	address_type CHARACTER VARYING(35) NULL,
	province CHARACTER VARYING(10) NULL,
	district CHARACTER VARYING(10) NULL,
	commune CHARACTER VARYING(10) NULL,
	village CHARACTER VARYING(10) NULL,
	house CHARACTER VARYING(100) NULL,
	street CHARACTER VARYING(100) NULL,
	country CHARACTER VARYING(3) NULL,
	UNIQUE (id_consumer, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_employers CASCADE;
CREATE TABLE bck_cbc_result_employers (
	id BIGSERIAL PRIMARY KEY,
	id_consumer BIGINT NOT NULL REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	seq INTEGER NULL,
	load_date CHARACTER VARYING(10) NULL,
	employment_type CHARACTER VARYING(35) NULL,
	self_employed CHARACTER VARYING(10) NULL,
	occupation CHARACTER VARYING(150) NULL,
	length_of_service INTEGER NULL,
	total_monthly_income NUMERIC(25, 2) NULL,
	currency CHARACTER VARYING(3) NULL,
	employer_name CHARACTER VARYING(250) NULL,
	address_type CHARACTER VARYING(35) NULL,
	province CHARACTER VARYING(10) NULL,
	district CHARACTER VARYING(10) NULL,
	commune CHARACTER VARYING(10) NULL,
	village CHARACTER VARYING(10) NULL,
	country CHARACTER VARYING(3) NULL,
	UNIQUE (id_consumer, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_summary CASCADE;
CREATE TABLE bck_cbc_result_summary (
	id_consumer BIGINT PRIMARY KEY REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	count_previous_enquiries INTEGER NULL,
	count_made_the_enquiry INTEGER NULL,
	count_accounts INTEGER NULL,
	count_accounts_normal INTEGER NULL,
	count_accounts_delinquent INTEGER NULL,
	count_accounts_closed INTEGER NULL,
	count_accounts_rejected INTEGER NULL,
	count_accounts_written_off INTEGER NULL,
	count_guaranteed_accounts INTEGER NULL,
	count_guaranteed_normal INTEGER NULL,
	count_guaranteed_delinquent INTEGER NULL,
	count_guaranteed_closed INTEGER NULL,
	count_guaranteed_rejected INTEGER NULL,
	count_guaranteed_written_off INTEGER NULL,
	eis_date CHARACTER VARYING(10) NULL
);

DROP TABLE IF EXISTS bck_cbc_result_totals CASCADE;
CREATE TABLE bck_cbc_result_totals (
	id BIGSERIAL PRIMARY KEY,
	id_consumer BIGINT NOT NULL REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	total_type CHARACTER VARYING(35) NULL,
	seq INTEGER NULL,
	currency CHARACTER VARYING(3) NULL,
	amount NUMERIC(25, 2) NULL,
	UNIQUE (id_consumer, total_type, seq)
);

DROP TABLE IF EXISTS bck_cbc_result_score CASCADE;
CREATE TABLE bck_cbc_result_score (
	id_consumer BIGINT PRIMARY KEY REFERENCES bck_cbc_result_consumers(id) ON DELETE CASCADE,
	score INTEGER NULL,
	score_card CHARACTER VARYING(35) NULL,
	score_index INTEGER NULL,
	odds CHARACTER VARYING(35) NULL,
	bad NUMERIC(10, 2) NULL,
	minimum INTEGER NULL,
	maximum INTEGER NULL,
	sc_error TEXT
);

