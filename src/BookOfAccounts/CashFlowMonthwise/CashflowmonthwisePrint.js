import React from "react";
import { Box, Typography } from "@mui/material";

function CashFlowMonthwisePrint({ startDate, endDate, rows = [], company }) {

  const data = Array.isArray(rows) ? rows : [];

  return (

    <Box sx={{ bgcolor: "#e9edf3", minHeight: "100vh", py: 3 }}>

      <Box
        id="print-area"
        sx={{
          width: "210mm",
          minHeight: "297mm",
          mx: "auto",
          bgcolor: "#fff",
          px: "18mm",
          py: "14mm",
          fontFamily: "Times New Roman",
          fontSize: 13,
          boxShadow: 3
        }}
      >

        {/* 🔹 COMPANY HEADER */}

        <Typography variant="h5" align="center" fontWeight={700}>
          {company?.CompanyName || "Company Name"}
        </Typography>

        <Typography align="center" fontSize={13}>
          {company?.Address1 || ""}
        </Typography>

        <Typography align="center" fontSize={13}>
          {company?.MobileNo || ""}
        </Typography>

        <Box mt={1} borderTop="2px solid #000" />

        {/* 🔹 REPORT TITLE */}

        <Typography align="center" fontWeight={700} mt={1}>
          CASH FLOW MONTHWISE
        </Typography>

        <Typography align="center" fontSize={12}>
          From {startDate} To {endDate}
        </Typography>

        <Box mt={1} borderTop="1px dashed #000" />

        {/* 🔹 TABLE HEADER */}

        <Box
          display="grid"
          gridTemplateColumns="140px 1fr 1fr 1fr 1fr"
          fontWeight={700}
          mt={1}
          pb={0.5}
        >
          <div>Date</div>
          <div>Opening Balance</div>
          <div>Debit</div>
          <div>Credit</div>
          <div>Closing Balance</div>
        </Box>

        <Box borderTop="1px solid #000" />

        {/* 🔹 TABLE DATA */}

        {data.length === 0 ? (
          <Typography align="center" mt={2}>
            No Data Available
          </Typography>
        ) : (
          data.map((r, i) => {

            const isTotal = r.Date === "**TOTAL**";

            return (
              <Box
                key={i}
                display="grid"
                gridTemplateColumns="140px 1fr 1fr 1fr 1fr"
                mt={0.5}
                fontWeight={isTotal ? 700 : 400}
                sx={{
                  borderBottom: isTotal ? "2px solid #000" : "none",
                  pt: 0.3,
                  pb: 0.3
                }}
              >
                <div>{r.Date}</div>
                <div>{r.Opening_Balance}</div>
                <div>{r.Debit}</div>
                <div>{r.Credit}</div>
                <div>{r.Closing_Balance}</div>
              </Box>
            );
          })
        )}

        {/* 🔹 FOOTER */}

        <Box mt={3} borderTop="1px dashed #000" />

        <Typography align="right" fontSize={11} mt={1}>
          Generated on: {new Date().toLocaleString()}
        </Typography>

      </Box>

    </Box>
  );
}

export default CashFlowMonthwisePrint;