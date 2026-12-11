const { buildInsert } = require("../query-builder");
const { Entities } = require("../entity");

const COLUMNS = [
  "id_cbc_enquiry",
  "id_acquisition",
  "cons_id_applciation_type",
  "cons_id_legal_type",
  "cons_legal_no",
  "cons_legal_date_expire",
  "cons_id_gender",
  "cons_id_marital_status",
  "cons_id_nationlaity",
  "cons_birth_date",
  "cons_birth_id_country",
  "cons_birth_id_province",
  "cons_birth_id_district",
  "cons_birth_id_commune",
  "cons_family_name",
  "cons_giving_name",
  "cons_family_name_kh",
  "cons_giving_name_kh",
  "cons_email",
  "cons_phone",
  "adr_id_type",
  "adr_id_country",
  "adr_id_province",
  "adr_id_district",
  "adr_id_commune",
  "adr_id_village",
  "adr_village_other",
  "adr_village_other_kh",
  "adr_address_line",
  "adr_address_line_kh",
  "adr_postal_code",
  "adr_city",
  "adr_city_kh",
  "occ_id_employment_type",
  "occ_self_employed",
  "occ_length_of_service",
  "occ_occupation",
  "occ_total_monthly_income",
  "occ_id_currency",
  "occ_employer_name",
  "occ_id_employer_address_type",
  "occ_id_country",
  "occ_id_province",
  "occ_id_district",
  "occ_id_commune",
  "occ_id_village",
  "occ_village_other",
  "occ_village_other_kh",
  "occ_address_line",
  "occ_address_line_kh",
  "occ_postal_code",
  "occ_city",
  "occ_city_kh",
];

class BckCbcEnquiryRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll(id) {
    const result = await this.pool.query("SELECT * FROM bck_cbc_enquiry_consumers WHERE id_cbc_enquiry = $1", [id]);
    return result.rows.map((row) => new Entities(row));
  }

  async create(data) {

    const createdRecords = [];
    const idCbcEnquiry = data.idCbcEnquiry ?? "";
    const consumers = data.consumers ?? [];
    
    const client = await this.pool.connect();

    try {
      if (idCbcEnquiry !== "") {
        if(consumers.length > 0) {
          await client.query("BEGIN");
          
          for (const record of consumers) {
            const query = buildInsert("bck_cbc_enquiry_consumers", { ...record, idCbcEnquiry }, "*", COLUMNS);
            const result = await client.query(query.text, query.values);
            const createdRecord = new Entities(result.rows[0]);
            delete createdRecord.id;
            delete createdRecord.idCbcEnquiry;
            createdRecords.push(createdRecord);
          }

          await client.query("COMMIT");
          return createdRecords;
        }
      }
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    return createdRecords;
  }
  
}

module.exports = BckCbcEnquiryRepository;
