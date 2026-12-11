const { buildInsert } = require("../query-builder");

async function insertRow(client, table, data, columns) {
  const query = buildInsert(table, data, "*", columns);
  const result = await client.query(query.text, query.values);
  return result.rows[0];
}

function toInteger(value) {
  return value === "" || value === undefined || value === null
    ? null
    : Number(value);
}

function toDecimal(value) {
  return value === "" || value === undefined || value === null
    ? null
    : value;
}

class BckCbcResultRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create(idCbcEnquiry, report) {
    if (!report || typeof report !== "object") {
      throw new Error("CBC report is required");
    }

    const client = await this.pool.connect();

    try {
      await client.query("BEGIN");
      await client.query(
        "DELETE FROM bck_cbc_result_master WHERE id_cbc_enquiry = $1",
        [idCbcEnquiry]
      );

      await insertRow(
        client,
        "bck_cbc_result_master",
        {
          idCbcEnquiry,
          enquiryType: report.ENQUIRY_TYPE,
          reportDate: report.REPORT_DATE,
          enquiryNo: report.ENQUIRY_NO,
          productType: report.PRODUCT_TYPE,
          noOfApplicants: toInteger(report.NO_OF_APPLICANTS),
          accountType: report.ACCOUNT_TYPE,
          enquiryReference: report.ENQUIRY_REFERENCE,
          amount: toDecimal(report.AMOUNT),
          currency: report.CURRENCY,
          disclaimer: report.DISCLAIMER
        },
        [
          "id_cbc_enquiry",
          "enquiry_type",
          "report_date",
          "enquiry_no",
          "product_type",
          "no_of_applicants",
          "account_type",
          "enquiry_reference",
          "amount",
          "currency",
          "disclaimer"
        ]
      );

      for (const [index, consumer] of (report.CONSUMER || []).entries()) {
        const consumerRow = await insertRow(
          client,
          "bck_cbc_result_consumers",
          {
            idCbcEnquiry,
            seq: index + 1,
            capl: consumer.CAPL,
            cid1: consumer.CID?.CID1,
            cid2: consumer.CID?.CID2,
            cid3: consumer.CID?.CID3,
            pcNmfa: consumer.PROVIDED?.PCNAM?.PCNMFA,
            pcNm1a: consumer.PROVIDED?.PCNAM?.PCNM1A,
            pcNmfe: consumer.PROVIDED?.PCNAM?.PCNMFE,
            pcNm1e: consumer.PROVIDED?.PCNAM?.PCNM1E,
            pcDob: consumer.PROVIDED?.PCDOB,
            pcPlbc: consumer.PROVIDED?.PCPLB?.PCPLBC,
            pcPlbp: consumer.PROVIDED?.PCPLB?.PCPLBP,
            pcPlbd: consumer.PROVIDED?.PCPLB?.PCPLBD,
            pcPlbcm: consumer.PROVIDED?.PCPLB?.PCPLBCM,
            pcGender: consumer.PROVIDED?.PCGND,
            pcMaritalStatus: consumer.PROVIDED?.PCMAR,
            pcNationality: consumer.PROVIDED?.PCNAT,
            pcEmail: consumer.PROVIDED?.PCEML,
            acId1: consumer.AVAILABLE?.ACID?.ACID1,
            acId2: consumer.AVAILABLE?.ACID?.ACID2,
            acId3: consumer.AVAILABLE?.ACID?.ACID3,
            acNmfa: consumer.AVAILABLE?.ACNAM?.ACNMFA,
            acNm1a: consumer.AVAILABLE?.ACNAM?.ACNM1A,
            acNm7a: consumer.AVAILABLE?.ACNAM?.ACNM7A,
            acNmfe: consumer.AVAILABLE?.ACNAM?.ACNMFE,
            acNm1e: consumer.AVAILABLE?.ACNAM?.ACNM1E,
            acNm7e: consumer.AVAILABLE?.ACNAM?.ACNM7E,
            acDob: consumer.AVAILABLE?.ACDOB,
            acPlbc: consumer.AVAILABLE?.ACPLB?.ACPLBC,
            acPlbp: consumer.AVAILABLE?.ACPLB?.ACPLBP,
            acPlbd: consumer.AVAILABLE?.ACPLB?.ACPLBD,
            acPlbcm: consumer.AVAILABLE?.ACPLB?.ACPLBCM,
            acGender: consumer.AVAILABLE?.ACGND,
            acMaritalStatus: consumer.AVAILABLE?.ACMAR,
            acNationality: consumer.AVAILABLE?.ACNAT,
            acEmail: consumer.AVAILABLE?.ACEML,
            advisoryText: consumer.ADVISORY_SUMMARY_TEXT?.ADVISORY_TEXT
          },
          [
            "id_cbc_enquiry",
            "seq",
            "capl",
            "cid1",
            "cid2",
            "cid3",
            "pc_nmfa",
            "pc_nm1a",
            "pc_nmfe",
            "pc_nm1e",
            "pc_dob",
            "pc_plbc",
            "pc_plbp",
            "pc_plbd",
            "pc_plbcm",
            "pc_gender",
            "pc_marital_status",
            "pc_nationality",
            "pc_email",
            "ac_id1",
            "ac_id2",
            "ac_id3",
            "ac_nmfa",
            "ac_nm1a",
            "ac_nm7a",
            "ac_nmfe",
            "ac_nm1e",
            "ac_nm7e",
            "ac_dob",
            "ac_plbc",
            "ac_plbp",
            "ac_plbd",
            "ac_plbcm",
            "ac_gender",
            "ac_marital_status",
            "ac_nationality",
            "ac_email",
            "advisory_text"
          ]
        );
        const consumerId = consumerRow.id;

        await this.insertAdditionalIds(client, consumerId, consumer.ADDITIONAL_IDS);
        await this.insertAdditionalNames(client, consumerId, consumer.ADDITIONAL_NAMES);
        await this.insertPreviousEnquiries(
          client,
          consumerId,
          consumer.PREV_ENQUIRIES
        );
        await this.insertAccounts(client, consumerId, consumer.ACC_DETAILS);
        await this.insertAddresses(client, consumerId, consumer.ADDRESSES);
        await this.insertEmployers(client, consumerId, consumer.EMPLOYERS);
        await this.insertSummary(client, consumerId, consumer.SUMMARY);
        await this.insertTotals(client, consumerId, consumer.SUMMARY);
        await this.insertScore(client, consumerId, consumer.SCORE);
      }

      await client.query("COMMIT");
      return { idCbcEnquiry, report };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async insertAdditionalIds(client, consumerId, records = []) {
    for (const [index, record] of records.entries()) {
      await insertRow(
        client,
        "bck_cbc_result_additional_ids",
        {
          idConsumer: consumerId,
          seq: index + 1,
          cid1: record.AID_CID1,
          cid2: record.AID_CID2,
          cid3: record.AID_CID3,
          loadDate: record.AID_LOADDT
        },
        ["id_consumer", "seq", "cid1", "cid2", "cid3", "load_date"]
      );
    }
  }

  async insertAdditionalNames(client, consumerId, records = []) {
    for (const [index, record] of records.entries()) {
      await insertRow(
        client,
        "bck_cbc_result_additional_names",
        {
          idConsumer: consumerId,
          seq: index + 1,
          cNmfa: record.ANM_CNMFA,
          cNm1a: record.ANM_CNM1A,
          cNm2a: record.ANM_CNM2A,
          cNm3a: record.ANM_CNM3A,
          cNm7a: record.ANM_CNM7A,
          cNmfe: record.ANM_CNMFE,
          cNm1e: record.ANM_CNM1E,
          cNm2e: record.ANM_CNM2E,
          cNm3e: record.ANM_CNM3E,
          cNm7e: record.ANM_CNM7E,
          loadDate: record.ANM_LOAD_DT
        },
        [
          "id_consumer",
          "seq",
          "c_nmfa",
          "c_nm1a",
          "c_nm2a",
          "c_nm3a",
          "c_nm7a",
          "c_nmfe",
          "c_nm1e",
          "c_nm2e",
          "c_nm3e",
          "c_nm7e",
          "load_date"
        ]
      );
    }
  }

  async insertPreviousEnquiries(client, consumerId, records = []) {
    for (const [index, record] of records.entries()) {
      await insertRow(
        client,
        "bck_cbc_result_previous_enquiries",
        {
          idConsumer: consumerId,
          seq: index + 1,
          enquiryDate: record.PE_DATE,
          enquirer: record.PE_ENQR,
          enquiryType: record.PE_TYPE,
          accountType: record.PE_ACCT,
          memberReference: record.PE_MEMB_REF,
          product: record.PE_PRD,
          amount: toDecimal(record.PE_AMOUNT),
          currency: record.PE_CURR,
          applicant: record.PE_APPL,
          nameFamilyEn: record.PE_NAME?.PE_NMFE,
          nameGivenEn: record.PE_NAME?.PE_NM1E,
          name7En: record.PE_NAME?.PE_NM7E,
          nameFamilyKh: record.PE_NAME?.PE_NMFA,
          nameGivenKh: record.PE_NAME?.PE_NM1A,
          name7Kh: record.PE_NAME?.PE_NM7A
        },
        [
          "id_consumer",
          "seq",
          "enquiry_date",
          "enquirer",
          "enquiry_type",
          "account_type",
          "member_reference",
          "product",
          "amount",
          "currency",
          "applicant",
          "name_family_en",
          "name_given_en",
          "name_7_en",
          "name_family_kh",
          "name_given_kh",
          "name_7_kh"
        ]
      );
    }
  }

  async insertAccounts(client, consumerId, records = []) {
    for (const [index, record] of records.entries()) {
      await insertRow(
        client,
        "bck_cbc_result_accounts",
        {
          idConsumer: consumerId,
          seq: index + 1,
          creditor: record.ACC_CRDTR,
          product: record.ACC_PRD,
          groupReference: record.ACC_GRP_REF,
          accountNumber: record.ACC_ACC_NO,
          restructuredLoan: record.ACC_RST_LOAN,
          currency: record.ACC_CURR,
          creditLimit: toDecimal(record.ACC_LIMIT),
          issueDate: record.ACC_ISSU_DT,
          productExpiryDate: record.ACC_PROD_EXP_DT,
          status: record.ACC_STATUS,
          closeDate: record.ACC_CLSD_DT,
          term: toInteger(record.ACC_TNR),
          frequency: record.ACC_FRQ,
          instalment: toDecimal(record.ACC_INSTL),
          security: record.ACC_SEC,
          currentBalance: toDecimal(record.ACC_CUB),
          overdueBalance: toDecimal(record.ACC_ODB),
          lastAmountPaid: toDecimal(record.ACC_LAST_AMT_PD),
          lastPaymentDate: record.ACC_LAST_PAY_DT,
          asOfDate: record.ACC_AS_OF_DT,
          nextDueDate: record.ACC_NXT_DU_DT,
          summary: record.ACC_SUMMRY,
          applicant: record.ACC_CAPL,
          loanType: record.ACC_LOAN_TYPE
        },
        [
          "id_consumer",
          "seq",
          "creditor",
          "product",
          "group_reference",
          "account_number",
          "restructured_loan",
          "currency",
          "credit_limit",
          "issue_date",
          "product_expiry_date",
          "status",
          "close_date",
          "term",
          "frequency",
          "instalment",
          "security",
          "current_balance",
          "overdue_balance",
          "last_amount_paid",
          "last_payment_date",
          "as_of_date",
          "next_due_date",
          "summary",
          "applicant",
          "loan_type"
        ]
      );
    }
  }

  async insertAddresses(client, consumerId, records = []) {
    for (const [index, record] of records.entries()) {
      await insertRow(
        client,
        "bck_cbc_result_addresses",
        {
          idConsumer: consumerId,
          seq: index + 1,
          loadDate: record.CA_LOAD_DT,
          addressType: record.CA_CADT,
          province: record.CA_PROV,
          district: record.CA_DIST,
          commune: record.CA_COMM,
          village: record.CA_VILL,
          house: record.CA_HOUSE,
          street: record.CA_STREET,
          country: record.CA_CAD9
        },
        [
          "id_consumer",
          "seq",
          "load_date",
          "address_type",
          "province",
          "district",
          "commune",
          "village",
          "house",
          "street",
          "country"
        ]
      );
    }
  }

  async insertEmployers(client, consumerId, records = []) {
    for (const [index, record] of records.entries()) {
      await insertRow(
        client,
        "bck_cbc_result_employers",
        {
          idConsumer: consumerId,
          seq: index + 1,
          loadDate: record.EDLD,
          employmentType: record.ETYP,
          selfEmployed: record.ESLF,
          occupation: record.EOCE,
          lengthOfService: toInteger(record.ELEN),
          totalMonthlyIncome: toDecimal(record.ETMS),
          currency: record.ECURR,
          employerName: record.ENME,
          addressType: record.EADR?.EA_CADT,
          province: record.EADR?.EA_PROV,
          district: record.EADR?.EA_DIST,
          commune: record.EADR?.EA_COMM,
          village: record.EADR?.EA_VILL,
          country: record.EADR?.EA_AD9
        },
        [
          "id_consumer",
          "seq",
          "load_date",
          "employment_type",
          "self_employed",
          "occupation",
          "length_of_service",
          "total_monthly_income",
          "currency",
          "employer_name",
          "address_type",
          "province",
          "district",
          "commune",
          "village",
          "country"
        ]
      );
    }
  }

  async insertSummary(client, consumerId, summary) {
    if (!summary) return;

    await insertRow(
      client,
      "bck_cbc_result_summary",
      {
        idConsumer: consumerId,
        countPreviousEnquiries: toInteger(summary.CNT_PE),
        countMadeTheEnquiry: toInteger(summary.CNT_MTDE),
        countAccounts: toInteger(summary.CNT_ACC),
        countAccountsNormal: toInteger(summary.CNT_ACC_NORM),
        countAccountsDelinquent: toInteger(summary.CNT_ACC_DELQ),
        countAccountsClosed: toInteger(summary.CNT_ACC_CLO),
        countAccountsRejected: toInteger(summary.CNT_ACC_REJ),
        countAccountsWrittenOff: toInteger(summary.CNT_ACC_WRO),
        countGuaranteedAccounts: toInteger(summary.CNT_GACC),
        countGuaranteedNormal: toInteger(summary.CNT_GACC_NORM),
        countGuaranteedDelinquent: toInteger(summary.CNT_GACC_DELQ),
        countGuaranteedClosed: toInteger(summary.CNT_GACC_ACC_CLO),
        countGuaranteedRejected: toInteger(summary.CNT_GACC_REJ),
        countGuaranteedWrittenOff: toInteger(summary.CNT_GACC_WRO),
        eisDate: summary.EISDT
      },
      [
        "id_consumer",
        "count_previous_enquiries",
        "count_made_the_enquiry",
        "count_accounts",
        "count_accounts_normal",
        "count_accounts_delinquent",
        "count_accounts_closed",
        "count_accounts_rejected",
        "count_accounts_written_off",
        "count_guaranteed_accounts",
        "count_guaranteed_normal",
        "count_guaranteed_delinquent",
        "count_guaranteed_closed",
        "count_guaranteed_rejected",
        "count_guaranteed_written_off",
        "eis_date"
      ]
    );
  }

  async insertTotals(client, consumerId, summary) {
    if (!summary) return;

    const totals = [
      ["limits", summary.TOT_LIMITS],
      ["guaranteed_limits", summary.TOT_GLIMITS],
      ["liabilities", summary.TOT_LIABILITIES],
      ["guaranteed_liabilities", summary.TOT_GLIABILITIES],
      ["written_off", summary.TOT_WO_AMT],
      ["guaranteed_written_off", summary.TOT_GWO_AMT],
      ["written_off_balance", summary.TOT_WO_OS_BALANCE],
      ["guaranteed_written_off_balance", summary.TOT_GWO_OS_BALANCE]
    ];

    for (const [type, records] of totals) {
      for (const [index, record] of (records || []).entries()) {
        const currencyKey = Object.keys(record).find((key) =>
          key.endsWith("_CURR")
        );
        const amountKey = Object.keys(record).find((key) =>
          key.endsWith("_LIM") ||
          key.endsWith("_GLIM") ||
          key.endsWith("_LIAB") ||
          key.endsWith("_GLIAB") ||
          key.endsWith("_WO") ||
          key.endsWith("_GWO") ||
          key.endsWith("_OS_BAL") ||
          key.endsWith("_GWO_OS_BAL")
        );

        await insertRow(
          client,
          "bck_cbc_result_totals",
          {
            idConsumer: consumerId,
            totalType: type,
            seq: index + 1,
            currency: record[currencyKey],
            amount: toDecimal(record[amountKey])
          },
          [
            "id_consumer",
            "total_type",
            "seq",
            "currency",
            "amount"
          ]
        );
      }
    }
  }

  async insertScore(client, consumerId, score) {
    if (!score) return;

    await insertRow(
      client,
      "bck_cbc_result_score",
      {
        idConsumer: consumerId,
        score: toInteger(score.SC_SCORE) ?? 0,
        scoreCard: score.SC_SCORECARD ?? "",
        scoreIndex: toInteger(score.SC_SCOREINDEX) ?? 0,
        odds: score.SC_ODDS ?? "",
        bad: toDecimal(score.SC_BAD) ?? 0,
        minimum: toInteger(score.SC_MINIMUM) ?? 0,
        maximum: toInteger(score.SC_MAXIMUM) ?? 0,
        odds: score.SC_ERROR ?? "",
      },
      [
        "id_consumer",
        "score",
        "score_card",
        "score_index",
        "odds",
        "bad",
        "minimum",
        "maximum",
        "sc_error",
      ]
    );
  }
}

module.exports = BckCbcResultRepository;
