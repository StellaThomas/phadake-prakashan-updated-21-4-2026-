import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Box,
  Paper,
  Typography,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Container,
  Grid,
  Autocomplete,
  Stack,
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TDSPrintTemplate from "./TdsPrintTemplate";

export default function TDSRegister() {
  const reportRef = useRef();

  const [parties, setParties] = useState([]);
  const [selectedParty, setSelectedParty] = useState(null);
  const [summaryMode, setSummaryMode] = useState("no");
  const [rows, setRows] = useState([]);
  const getFinancialYear = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;

    let startYear = year;
    let endYear = year + 1;

    if (month < 4) {
      startYear = year - 1;
      endYear = year;
    }

    return {
      start: `${startYear}-04-01`,
      end: `${endYear}-03-31`,
    };
  };
  const [printing, setPrinting] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);
  const [loading, setLoading] = useState(false);


  const [dates, setDates] = useState(getFinancialYear());

  useEffect(() => {
    const stored = localStorage.getItem("SelectedCompany");

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setActiveCompany(parsed);
        console.log("✅ Loaded Company:", parsed);
      } catch (e) {
        console.error("❌ Invalid company data");
      }
    } else {
      console.warn("⚠️ No company in localStorage");
    }
  }, []);

  useEffect(() => {
    if (!activeCompany?.Id) {
      console.warn("⚠️ Company not selected");
      return;
    }

   const loadParties = async () => {

  try {

    console.log("Active Company:", activeCompany);

    // 🛑 COMPANY CHECK
    if (!activeCompany?.Id) return;

    setLoading(true);

    const res = await axios.get(
      `https://publication.microtechsolutions.net.in/php/Accountget.php?companyId=${activeCompany.Id}`
    );

    console.log("API RESPONSE:", res.data);

    // ✅ SAFE DATA
    const accounts = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    setParties(accounts.slice(0, 500));

    // ✅ TOASTS
    toast.dismiss();

    if (accounts.length > 0) {
      toast.success(`✅ ${accounts.length} Parties Loaded Successfully 🎉`, {
        position: "top-right",
        autoClose: 2000,
        theme: "colored"
      });
    } else {
      toast.info("📭 No Party Records Found", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored"
      });
    }

  } catch (error) {

    console.error("API ERROR:", error);

    toast.error("❌ Failed to load party list");

  } finally {

    setLoading(false);

  }

};
    loadParties();
  }, [activeCompany?.Id]); // ✅ correct dependency


 const fetchTDS = async () => {

  try {

    // 🛑 COMPANY CHECK (IMPORTANT)
    if (!activeCompany?.Id) {
      toast.error("🏢 Please select company first!");
      return [];
    }

    // 🔍 DEBUG
    console.log("Selected Party:", selectedParty);
    console.log("CompanyId:", activeCompany?.Id);

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getTDSRegister.php",
      {
        params: {
          fromdate: dates.start,
          todate: dates.end,
          showBooks: summaryMode,

          // ✅ PARTY FIX
          party: selectedParty?.Id || "ALL",

          // 🔥 ADD THIS
          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API DATA:", res.data);

    // ✅ SAFE RESPONSE HANDLING
    if (Array.isArray(res.data)) {
      return res.data;
    }

    if (Array.isArray(res.data?.data)) {
      return res.data.data;
    }

    return [];

  } catch (err) {

    console.error("TDS API Error:", err);

    toast.error("❌ Failed to fetch TDS data");

    return [];

  }

};

const handlePrint = async () => {
  setPrinting(true);

  try {
    // ✅ STEP 1: Company check
    if (!activeCompany?.Id) {
      toast.error("❌ Company not selected");
      return;
    }

    // ✅ STEP 2: Fetch data
    const data = await fetchTDS();

    if (!Array.isArray(data) || data.length === 0) {
      toast.error("❌ No data found");
      return;
    }

    const doc = new jsPDF("p", "mm", "a4");

    // ================= HEADER FUNCTION =================
    const drawHeader = () => {
      doc.setFontSize(14);
      doc.text(
        activeCompany?.CompanyName || "Company Name",
        105,
        10,
        { align: "center" }
      );

      doc.setFontSize(10);
      doc.text(
        activeCompany?.Address1 || "",
        105,
        16,
        { align: "center" }
      );

      doc.setFontSize(12);
      doc.text("TDS Register", 105, 22, { align: "center" });

      doc.setFontSize(10);
      doc.text(
        `From ${dates.start} to ${dates.end}`,
        105,
        28,
        { align: "center" }
      );

      // ✅ line for clean UI
      doc.line(10, 32, 200, 32);
    };

    // ================= TABLE =================
    const tableColumn = [
      "Trans Date",
      "Entry #",
      "Ref No",
      "Trans Cd",
      "Amount",
      "Surcharge",
      "Cess",
      "Total TDS",
      "Dep Date",
      "Bank",
      "Cert",
    ];

    const tableRows = data.map((row) => [
      row["Trans. Date"] || "",
      row["Entry/Ref.no."] || "",
      row["Ref No"] || "",
      row["Trans. Cd."] || "",
      row["Amount Rate"] || "0",
      row["TDS Surcharge Amount"] || "0",
      row["H. Edu. Cess"] || "0",
      row["Total TDS"] || "0",
      row["Dt of Dep."] || "",
      row["Bank Name"] || "",
      row["Cert"] || "",
    ]);

    // ================= AUTOTABLE =================
    autoTable(doc, {
  head: [tableColumn],
  body: tableRows,

  // ✅ FIRST PAGE START
  startY: 35,

  // ✅ MAIN FIX: apply margin to ALL pages
  margin: {
    top: 35,   // 🔥 THIS FIXES OVERLAP
  },

  styles: {
    fontSize: 8,
  },

  headStyles: {
    fillColor: [26, 35, 126],
  },

  didDrawPage: function () {
    drawHeader(); // your header function
  },
});

    // ================= OPEN PDF =================
    const pdfBlob = doc.output("bloburl");
    window.open(pdfBlob, "_blank");

  } catch (error) {
    console.error("Print Error:", error);
    toast.error("❌ Something went wrong while printing");
  } finally {
    setPrinting(false);
  }
};

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      <Typography
        variant="h5"
        fontWeight={700}
        mb={3}
        color="primary"
        textAlign="center"
      >
        TDS Register
      </Typography>

      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" fontWeight={700}>
              REPORT PERIOD
            </Typography>

            <Stack direction="row" spacing={2} sx={{ mt: 1, mb: 4 }}>
              <TextField
                label="From Date"
                type="date"
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={dates.start}
                onChange={(e) => setDates({ ...dates, start: e.target.value })}
              />

              <TextField
                label="To Date"
                type="date"
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={dates.end}
                onChange={(e) => setDates({ ...dates, end: e.target.value })}
              />
            </Stack>

            <RadioGroup
              row
              value={summaryMode}
              onChange={(e) => setSummaryMode(e.target.value)}
            >
              <FormControlLabel
                value="yes"
                control={<Radio />}
                label="Show Summary"
              />

              <FormControlLabel
                value="no"
                control={<Radio />}
                label="Detailed View"
              />
            </RadioGroup>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" fontWeight={700}>
              SELECT PARTY
            </Typography>

            <Autocomplete
              options={parties || []}
              loading={loading}
              value={selectedParty}
              onChange={(e, v) => setSelectedParty(v)}
              getOptionLabel={(option) =>
                `${option?.AccountCode || ""} - ${option?.AccountName || ""}`
              }
              isOptionEqualToValue={(option, value) => option?.Id === value?.Id}
              loadingText="Loading parties..."
              noOptionsText="No parties found"
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  placeholder="Select Party"
                />
              )}
            />

            <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<PrintIcon />}
                onClick={handlePrint}
                disabled={printing}
                sx={{ bgcolor: "#1a237e", height: 45 }}
              >
                {printing ? "Generating..." : "GENERATE PRINT"}
              </Button>

              <Button
                variant="outlined"
                color="error"
                startIcon={<CloseIcon />}
                fullWidth
              >
                CLOSE
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ position: "absolute", top: -10000, left: -10000 }}>
        <TDSPrintTemplate
          ref={reportRef}
          data={{
            dates,
            rows,
          }}
        />
      </Box>
    </Container>
  );
}
