import React from "react";
import { Box, Typography } from "@mui/material";

function CashFlowDaywisePrint({ startDate, endDate, rows = [], company }) {

  const data = Array.isArray(rows) ? rows : [];

  return (

    <Box sx={{ bgcolor:"#e9edf3", minHeight:"100vh", py:3 }}>

      <Box
        id="print-area"
        sx={{
          width:"210mm",
          minHeight:"297mm",
          mx:"auto",
          bgcolor:"#fff",
          px:"18mm",
          py:"15mm",
          fontFamily:"Times New Roman"
        }}
      >

        {/* ✅ COMPANY HEADER */}
      

        {/* ✅ LINE */}
        <Box mt={2} borderTop="2px solid #000"/>

        {/* ✅ TABLE HEADER */}
        <Box
          display="grid"
          gridTemplateColumns="120px repeat(4, 1fr)"
          mt={1}
          fontWeight={700}
          bgcolor="#f5f5f5"
          py={0.5}
          px={0.5}
        >
          <div>Date</div>
          <div style={{ textAlign:"right" }}>Opening Balance</div>
          <div style={{ textAlign:"right" }}>Debit</div>
          <div style={{ textAlign:"right" }}>Credit</div>
          <div style={{ textAlign:"right" }}>Closing Balance</div>
        </Box>

        <Box borderTop="1px solid #000" />

        {/* ✅ TABLE BODY */}
        {data.length > 0 ? (
          data.map((r, i) => {

            const isTotal = r.Date === "**TOTAL**";

            return (
              <Box
                key={i}
                display="grid"
                gridTemplateColumns="120px repeat(4, 1fr)"
                fontWeight={isTotal ? 700 : 400}
                bgcolor={isTotal ? "#f0f0f0" : "transparent"}
                py={0.3}
                px={0.5}
                borderBottom="1px dashed #ccc"
              >

                <div>{r.Date}</div>

                <div style={{ textAlign:"right" }}>
                  {r.Opening_Balance}
                </div>

                <div style={{ textAlign:"right" }}>
                  {r.Debit}
                </div>

                <div style={{ textAlign:"right" }}>
                  {r.Credit}
                </div>

                <div style={{ textAlign:"right" }}>
                  {r.Closing_Balance}
                </div>

              </Box>
            );
          })
        ) : (
          <Typography align="center" mt={3}>
            No Data Available
          </Typography>
        )}

        {/* ✅ FOOTER */}
        <Box mt={2} borderTop="2px solid #000"/>

      </Box>

    </Box>
  );
}

export default CashFlowDaywisePrint;