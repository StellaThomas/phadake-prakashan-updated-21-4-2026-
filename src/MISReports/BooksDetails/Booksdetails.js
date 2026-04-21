import { useState, useEffect, useRef } from "react";

import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  Stack,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Divider,
  Radio,
  RadioGroup,
  FormControlLabel,
  CircularProgress
} from "@mui/material";

import EventIcon from "@mui/icons-material/Event";
import TagIcon from "@mui/icons-material/Tag";
import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

import { useNavigate } from "react-router-dom";

import axios from "axios";
import dayjs from "dayjs";


import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function BooksDetails() {

  const navigate = useNavigate();
  const reportRef = useRef();

  const [panel, setPanel] = useState("period");
  const [showDetails, setShowDetails] = useState("yes");
  const [printing, setPrinting] = useState(false);
  const [reportData, setReportData] = useState([]);
const [loadingReport, setLoadingReport] = useState(false);
const [activeCompany, setActiveCompany] = useState(null);

  /* ================= FINANCIAL YEAR ================= */

  const today = dayjs();
  const fyYear = today.month() >= 3 ? today.year() : today.year() - 1;

  const [startDate, setStartDate] =
    useState(`${fyYear}-04-01`);

  const [endDate, setEndDate] =
    useState(`${fyYear + 1}-03-31`);

  /* ================= BOOK API ================= */

  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [searchCode, setSearchCode] = useState("");

  useEffect(() => {

    if (!searchCode) {
      setBooks([]);
      return;
    }

    loadBooks(searchCode);

  }, [searchCode]);


  useEffect(() => {
  const selected = localStorage.getItem("SelectedCompany");

  if (selected) {
    try {
      const parsed = JSON.parse(selected);
      setActiveCompany(parsed);
    } catch (e) {
      console.error("Company parse error", e);
    }
  }
}, []);

useEffect(() => {
  loadReport();
}, [startDate, endDate, showDetails]);

const loadBooks = async (code) => {
  if (!code || code.trim() === "") {
    setBooks([]);
    return;
  }

  try {
    setLoadingBooks(true);

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/Bookcodeget.php",
      {
        params: { BookCode: code }
      }
    );

    // ✅ FIX: SET DATA HERE
    if (Array.isArray(res.data) && res.data.length > 0) {
      setBooks(res.data);
    } else {
      setBooks([]);
    }

  } catch (error) {
    console.error("Book API Error:", error);
    setBooks([]);
  } finally {
    setLoadingBooks(false);
  }
};


const loadReport = async () => {

  try {

    // ✅ STEP 1: Validate dates
    if (!startDate || !endDate) {
      toast.warning("⚠️ Please select start and end date");
      return;
    }

    // 🛑 COMPANY CHECK (IMPORTANT)
    if (!activeCompany?.Id) {
      toast.error("🏢 Please select company first");
      return;
    }

    setLoadingReport(true);

    // 🔍 DEBUG
    console.log("SENDING PARAMS:", {
      startDate,
      endDate,
      showDetails,
      CompanyId: activeCompany?.Id
    });

    // ✅ STEP 2: API call
    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getBookDetails.php",
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          showDetails: showDetails === "yes" ? 1 : 0,

          // 🔥 ADD THIS (Capital C)
          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API RESPONSE:", res.data);

    // ✅ STEP 3: Handle response safely
    if (res.data && res.data.success) {

      const data = Array.isArray(res.data.data)
        ? res.data.data
        : [];

      setReportData(data);

      if (data.length === 0) {
        toast.warning("⚠️ No data found");
      } else {
        toast.success(`✅ ${data.length} records loaded`);
      }

    } else {

      toast.error("❌ API returned failure response");

      setReportData([]);

    }

  } catch (error) {

    console.error("Report API Error:", error);

    toast.error("🚫 Failed to fetch report data");

    setReportData([]);

  } finally {

    setLoadingReport(false);

  }

};

const handlePrintClick = async () => {
  try {
    setPrinting(true);

    // ✅ STEP 1: Date validation
    if (!startDate || !endDate) {
      toast.warning("⚠️ Please select date range");
      return;
    }

    // ✅ STEP 2: Book validation
    if (panel === "book" && !searchCode) {
      toast.warning("⚠️ Please enter Book Code");
      return;
    }

    // ✅ STEP 3: Loading toast
    const toastId = toast.loading("⏳ Generating report...");

    // ✅ STEP 4: API CALL
    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getBookDetails.php",
      {
        params: {
          startDate: startDate,
          endDate: endDate,
          showDetails: showDetails === "yes" ? 1 : 0
        }
      }
    );

    // ✅ STEP 5: Extract data
    let data = Array.isArray(res.data?.data) ? res.data.data : [];

    // 🔥 STEP 6: FILTER BY BOOK CODE (MAIN FIX)
    if (panel === "book" && searchCode) {
      data = data.filter(
        (item) => String(item.BookCode) === String(searchCode)
      );
    }

    // ✅ STEP 7: No data check
    if (data.length === 0) {
      toast.update(toastId, {
        render: "⚠️ No data found",
        type: "warning",
        isLoading: false,
        autoClose: 3000
      });
      return;
    }

    // ✅ STEP 8: Print
    handlePrint(data);

    // ✅ STEP 9: Success toast
    toast.update(toastId, {
      render: `✅ ${data.length} records printed successfully`,
      type: "success",
      isLoading: false,
      autoClose: 3000
    });

  } catch (err) {
    console.error(err);

    toast.error("🚫 Failed to generate report");
  } finally {
    setPrinting(false);
  }
};



  /* ================= PRINT ================= */
 const handlePrint = (data) => {
  const doc = new jsPDF();

  const columns = [
    "Sr No",
    "Book Code",
    "Book Name",
    "Sales",
    "Challan",
    "Total"
  ];

  const rows = data.map((item) => [
    item.SrNo,
    item.BookCode,
    item.BookName,
    item.Sales,
    item.Challan,
    item.Total
  ]);

  autoTable(doc, {
    startY: 40, // ✅ leave space for header

    head: [columns],
    body: rows,

    styles: { fontSize: 8 },

    margin: { top: 35 },

    // 🔥 HEADER ON EVERY PAGE
   didDrawPage: function () {

  // ✅ Company Name
  doc.setFontSize(14);
  doc.text(
    activeCompany?.CompanyName || "PHADKE BOOK HOUSE",
    105,
    10,
    { align: "center" }
  );

  // ✅ Address
  doc.setFontSize(10);
  doc.text(
    activeCompany?.Address1 || "",
    105,
    18, // 🔥 spacing increased
    { align: "center" }
  );

  // ✅ Report Title
  doc.setFontSize(11);
  doc.text(
    "Book Details Report",
    105,
    26, // 🔥 spacing increased
    { align: "center" }
  );

  // ✅ Date
  doc.setFontSize(10);
  doc.text(
    `From ${startDate} To ${endDate}`,
    105,
    32, // 🔥 spacing increased
    { align: "center" }
  );
}
  });

  window.open(doc.output("bloburl"), "_blank");
};


  return (

    <Box sx={{
      minHeight: "100vh",
      background: "#f4f6f8",
      p: 1

    }}>

      <ToastContainer
      position="top-right"
      autoClose={3000}
      theme="colored"
    />

 


      <Box sx={{ mb: 1, pb: 1, borderBottom: "2px solid #e0e0e0" }}>
        <Typography variant="h5" fontWeight={700} color="primary.main">
         Book Details
        </Typography>
        </Box>

      <Grid container spacing={3}>

        {/* LEFT MENU */}

        <Grid item xs={12} md={3}>

          <Paper sx={{ p: 1 }}>

            <Box spacing={2}>

              <Button
                variant={panel === "period" ? "contained" : "outlined"}
                startIcon={<EventIcon />}
                onClick={() => setPanel("period")}
              >
                Period
              </Button>

              <Button
                variant={panel === "book" ? "contained" : "outlined"}
                startIcon={<TagIcon />}
                onClick={() => setPanel("book")}
              >
                Book Code
              </Button>

            </Box>

          </Paper>

        </Grid>


        {/* RIGHT PANEL */}

        <Grid item xs={12} md={9}>

          <Paper sx={{ p: 1 }}>

            {/* Show Details */}

            <Typography fontWeight={600}>
              Show Details
            </Typography>

            <RadioGroup
              row
              value={showDetails}
              onChange={(e) => setShowDetails(e.target.value)}
            >
              <FormControlLabel value="yes" control={<Radio />} label="Yes" />
              <FormControlLabel value="no" control={<Radio />} label="No" />
            </RadioGroup>

            <Divider sx={{ my: 3 }} />

            {/* Period */}

            <Typography fontWeight={600}>
              Period
            </Typography>

            <Grid container spacing={2} mt={1}>

              <Grid item xs={6}>
                <TextField
                  label="Start Date"
                  type="date"
                  fullWidth
                  size="small"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={6}>
                <TextField
                  label="End Date"
                  type="date"
                  fullWidth
                  size="small"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

            </Grid>

            {/* Book Code */}

            {panel === "book" && (

              <Box mt={1}>

                <TextField
                  label="Enter Book Code"
                  fullWidth
                  size="small"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                />

                <Paper sx={{ mt: 1, maxHeight: 240, overflow: "auto" }}>

                  {loadingBooks
                    ? <CircularProgress sx={{ m: 2 }} />
                    :
                    <Table size="small">

                      <TableHead>

                        <TableRow>

                          <TableCell><b>Code</b></TableCell>
                          <TableCell><b>Name</b></TableCell>

                        </TableRow>

                      </TableHead>

                      <TableBody>

                        {books.length === 0 &&
                          <TableRow>
                            <TableCell colSpan={2}>
                              No Books Found
                            </TableCell>
                          </TableRow>
                        }

                        {books.map((book, index) => (

                          <TableRow key={index}>

                            <TableCell>{book.BookCode}</TableCell>

                            <TableCell>{book.BookName}</TableCell>

                          </TableRow>

                        ))}

                      </TableBody>

                    </Table>
                  }

                </Paper>

              </Box>

            )}

            {/* Buttons */}

            <Stack direction="row" spacing={2} justifyContent="center" mt={1}>

            

       <Button
  variant="contained"
  size="large"
  startIcon={<PrintIcon />}
  onClick={handlePrintClick}
  disabled={printing}
  sx={{ px: 4 }}
>
  {printing ? "Generating..." : "Print"}
</Button>


              <Button
                variant="contained"
                color="error"
                startIcon={<CloseIcon />}
                onClick={() => navigate(-1)}
              >
                Close
              </Button>

            </Stack>

          </Paper>

        </Grid>

      </Grid>


      {/* ================= PRINT AREA ================= */}

      <Box
        ref={reportRef}
        sx={{
          position: "absolute",
          left: "-9999px",
          width: "210mm",
          minHeight: "297mm",
          bgcolor: "#fff",
          p: "15mm",
          fontSize: "12px",
          fontFamily: "serif"
        }}
      >

        <Typography align="center" fontWeight="bold" fontSize={18}>
          PHADKE BOOK HOUSE
        </Typography>

        <Typography align="center" fontSize={14}>
          Book Details Report
        </Typography>

        <Typography align="center" fontSize={12}>
          From {startDate} To {endDate}
        </Typography>

        <Divider sx={{ my: 2 }} />

        <table style={{
          width: "100%",
          borderCollapse: "collapse"
        }}>

          <thead>

            <tr>

              <th style={thStyle}>Sr No</th>
              <th style={thStyle}>Book Code</th>
              <th style={thStyle}>Book Name</th>
              <th style={thStyle}>Sales</th>
              <th style={thStyle}>Challan</th>
              <th style={thStyle}>Total</th>

            </tr>

          </thead>

      <tbody>
  {reportData.length === 0 ? (
    <tr>
      <td colSpan="6" style={tdStyleCenter}>
        No Data Found
      </td>
    </tr>
  ) : (
    reportData.map((item, index) => (
      <tr key={index}>
        <td style={tdStyleCenter}>{item.SrNo}</td>
        <td style={tdStyleCenter}>{item.BookCode}</td>
        <td style={tdStyleCenter}>{item.BookName}</td>
        <td style={tdStyleCenter}>{item.Sales}</td>
        <td style={tdStyleCenter}>{item.Challan}</td>
        <td style={tdStyleCenter}>{item.Total}</td>
      </tr>
    ))
  )}
</tbody>

        </table>

      </Box>

    </Box>

  );

}

/* ================= PRINT STYLES ================= */

const thStyle = {
  border: "1px solid black",
  padding: "6px",
  fontWeight: "bold"
};

const tdStyleCenter = {
  border: "1px solid black",
  padding: "8px",
  textAlign: "center"
};


































