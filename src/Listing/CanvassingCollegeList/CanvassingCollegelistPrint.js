import React from "react";
import { Box, Paper } from "@mui/material";

export default function CanvassingCollegeListPrint({ data = [], state = {} }) {
  
  const dotMatrixStyle = {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: "12px",
    lineHeight: "1.3",
    color: "#000",
    textTransform: "uppercase"
  };

  return (
    <Box sx={{ background: "#fff", p: 0 }}>
      <Paper
        elevation={0}
        sx={{
          width: "190mm", // 🔥 REDUCED WIDTH (VERY IMPORTANT)
          minHeight: "297mm",
          mx: "auto",
          p: "8mm",       // 🔥 LESS PADDING
          background: "#fff",
          overflow: "hidden", // 🔥 PREVENT CUT
          ...dotMatrixStyle
        }}
      >

        {/* ================= HEADER ================= */}
        <Box sx={{ textAlign: "center", mb: 2 }}>
          
          <div style={{ fontSize: "18px", fontWeight: "bold" }}>
            {state.companyName || ""}
          </div>

          <div style={{ fontSize: "13px" }}>
            {state.address || ""}
          </div>

          <div style={{ marginTop: "5px", fontWeight: "bold" }}>
            CANVASSING COLLEGE LIST
          </div>

          <div style={{ marginTop: "5px" }}>
            CITY: {state.city || ""} &nbsp;&nbsp; | &nbsp;&nbsp;
            COLLEGE: {state.college || "ALL"}
          </div>

          <Box sx={{ borderBottom: "1px dashed #000", mt: 1, mb: 2 }} />
        </Box>

        {/* ================= DATA ================= */}
        {data.map((r, i) => (
          <Box key={i} sx={{ mb: 3, pageBreakInside: "avoid" }}>

            {/* 🔥 TABLE (NO CUT GUARANTEED) */}
            <table style={{ width: "100%", tableLayout: "fixed" }}>
              <tbody>
                <tr>
                  <td style={{ width: "40%" }}>
                    CITY: {r.City}
                  </td>

                  <td style={{ width: "30%", textAlign: "center" }}>
                    AREA: {r.Area}
                  </td>

                  <td style={{ width: "30%", textAlign: "right" }}>
                    SR.NO: {r.SrNo}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* COLLEGE NAME */}
            <Box sx={{ fontWeight: "bold", mt: 1, fontSize: "14px" }}>
              {r.CollegeName}
            </Box>

            {/* ADDRESS */}
            <Box sx={{ pl: "2ch", mt: 0.5 }}>
              <div style={{ whiteSpace: "pre-wrap" }}>{r.Address}</div>

              {r.MobileNo && (
                <div style={{ marginTop: "4px" }}>
                  CONTACT : {r.MobileNo}
                </div>
              )}
            </Box>

            {/* LINE */}
            <Box sx={{ borderBottom: "1px dashed #000", mt: 2, mb: 2 }} />
          </Box>
        ))}

        {/* NO DATA */}
        {data.length === 0 && (
          <div style={{ textAlign: "center", marginTop: "100px" }}>
            * NO RECORDS FOUND *
          </div>
        )}

      </Paper>
    </Box>
  );
}