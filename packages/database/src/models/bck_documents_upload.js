const {
  buildInsert,
  buildUpdate
} = require("../query-builder");

const COLUMNS = [
  "id_document",
  "category_name",
  "linked_id",
  "application_id",
  "upload_datetime",
  "origin_file_name",
  "origin_file_size",
  "origin_extension"
];

function toCamelCase(value) {
  return value.replace(/_([a-z])/g, (_match, letter) => letter.toUpperCase());
}

class BckDocumentsUploadEntity {
  constructor(data) {
    for (const [key, value] of Object.entries(data)) {
      this[toCamelCase(key)] = value;
    }
  }
}

class BckDocumentsUploadRepository {

  constructor(pool) {
    this.pool = pool;
  }

  async findAll() {
    const result = await this.pool.query("SELECT * FROM bck_documents_upload ORDER BY id_document DESC");
    return result.rows.map((row) => new BckDocumentsUploadEntity(row));
  }

  async findByPk(id) {
    const result = await this.pool.query("SELECT * FROM bck_documents_upload WHERE id_document = $1", [id]);
    return result.rows[0] ? new BckDocumentsUploadEntity(result.rows[0]) : null;
  }

  async exists(idAcquisition, excludeId) {
    const result = await this.pool.query(
      `SELECT 1 FROM bck_documents_upload WHERE id_document = $1 AND ($2::VARCHAR IS NULL OR id_document <> $2) LIMIT 1`,
      [idAcquisition, excludeId || null]
    );

    return result.rowCount > 0;
  }

  async create(data) {
    const query = buildInsert("bck_documents_upload", data, "*", COLUMNS);
    const result = await this.pool.query(query.text, query.values);
    return new BckDocumentsUploadEntity(result.rows[0]);
  }

  async createMany(records) {
    if (records.length === 0) {
      return [];
    }

    const client = await this.pool.connect();

    try {
      await client.query("BEGIN");

      const createdRecords = [];
      for (const record of records) {
        const query = buildInsert(
          "bck_documents_upload",
          record,
          "*",
          COLUMNS
        );
        const result = await client.query(query.text, query.values);
        createdRecords.push(new BckDocumentsUploadEntity(result.rows[0]));
      }

      await client.query("COMMIT");
      return createdRecords;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async update(id, data) {

    const record = await this.findByPk(id);
    if (!record) return null;

    const query = buildUpdate(
      "bck_documents_upload",
      data,
      "id_document",
      id,
      "*",
      COLUMNS
    );
    if (!query) return record;

    const result = await this.pool.query(query.text, query.values);
    return new BckDocumentsUploadEntity(result.rows[0]);
  }
  
}

module.exports = BckDocumentsUploadRepository;
