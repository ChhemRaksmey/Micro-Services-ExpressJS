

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


DROP FUNCTION IF EXISTS fn_tg_bck_acquisition_bi CASCADE;
CREATE OR REPLACE FUNCTION fn_tg_bck_acquisition_bi()
RETURNS TRIGGER AS $$
BEGIN

    IF NEW.id_acquisition IS NULL OR NEW.id_acquisition = '' THEN
        NEW.id_acquisition := fn_generate_id('CAQ', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


DROP FUNCTION IF EXISTS fn_tg_sys_user_bi CASCADE;
CREATE OR REPLACE FUNCTION fn_tg_sys_user_bi()
RETURNS TRIGGER AS $$
BEGIN

    IF NEW.id_user IS NULL OR NEW.id_user = '' THEN
        NEW.id_user := fn_generate_id('USR', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


DROP FUNCTION IF EXISTS fn_bck_cbc_enquiry_master_bi CASCADE;
CREATE OR REPLACE FUNCTION fn_bck_cbc_enquiry_master_bi()
RETURNS TRIGGER AS $$
BEGIN

    IF NEW.id_cbc_enquiry IS NULL OR NEW.id_cbc_enquiry = '' THEN
        NEW.id_cbc_enquiry := fn_generate_id('CBC', TRUE, FALSE, 6);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;






DROP TRIGGER IF EXISTS tg_bck_acquisition_request_bi ON bck_acquisition_request CASCADE;
CREATE TRIGGER tg_bck_acquisition_request_bi
BEFORE INSERT ON bck_acquisition_request
FOR EACH ROW
EXECUTE FUNCTION fn_tg_bck_acquisition_request_bi();


DROP TRIGGER IF EXISTS tg_bck_acquisition_bi ON bck_acquisition CASCADE;
CREATE TRIGGER tg_bck_acquisition_bi
BEFORE INSERT ON bck_acquisition
FOR EACH ROW
EXECUTE FUNCTION fn_tg_bck_acquisition_bi();


DROP TRIGGER IF EXISTS tg_fn_tg_sys_user_bi ON sys_user CASCADE;
CREATE TRIGGER tg_fn_tg_sys_user_bi
BEFORE INSERT ON sys_user
FOR EACH ROW
EXECUTE FUNCTION fn_tg_sys_user_bi();


DROP TRIGGER IF EXISTS tg_fn_bck_cbc_enquiry_master_bi ON bck_cbc_enquiry_master CASCADE;
CREATE TRIGGER tg_fn_bck_cbc_enquiry_master_bi
BEFORE INSERT ON bck_cbc_enquiry_master
FOR EACH ROW
EXECUTE FUNCTION fn_bck_cbc_enquiry_master_bi();







