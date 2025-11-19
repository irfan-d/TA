import express from "express";
import {
  getStudents,
  getStudentsByName,
  postStudents,
  putStudents,
  deleteStudents,
  getStaticStudents
} from "./controller.js";

const router = express.Router();

router.get("/", getStudents);
router.get("/static", getStaticStudents);
router.get("/:name", getStudentsByName);
router.post("/", postStudents);
router.put("/:name", putStudents);
router.delete("/:name", deleteStudents);

export default router;
