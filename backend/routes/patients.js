const express = require("express");
const { pool } = require("../db");
const { requireAuth } = require("../auth");
const { validateBody, validatePositiveIntParam } = require("../middleware/validate");

const router = express.Router();

const validatePatient = validateBody((body) => {
    const patientName = String(body.patient_name || "").trim();
    const mobileNumber = String(body.mobile_number || "").trim();
    if (patientName.length < 3 || patientName.length > 150 || !/^[6-9]\d{9}$/.test(mobileNumber)) {
        return { error: "Patient name (3-150 chars) and a valid 10-digit mobile number are required." };
    }
    return { data: { patientName, mobileNumber } };
});

// PATCH /api/patients/:id (Clinic Staff / Admin only)
router.patch(
    "/:id",
    requireAuth(["Clinic Staff", "Admin"]),
    validatePositiveIntParam("id", "patient ID"),
    validatePatient,
    async (req, res, next) => {
        try {
            const { patientName, mobileNumber } = req.validatedBody;
            const [result] = await pool.query(
                "UPDATE patients SET patient_name = ?, mobile_number = ? WHERE patient_id = ?",
                [patientName, mobileNumber, req.params.id]
            );
            if (!result.affectedRows) {
                return res.status(404).json({ error: "Patient not found." });
            }
            res.json({ patient_id: Number(req.params.id), patient_name: patientName, mobile_number: mobileNumber });
        } catch (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({ error: "Another patient record already has this name and mobile number." });
            }
            next(err);
        }
    }
);

module.exports = router;
