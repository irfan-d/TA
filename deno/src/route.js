import { Router } from "@oak/oak";
import {
  getStudents,
  getStudentsByName,
  postStudents,
  putStudents,
  deleteStudents,
  getStaticStudents,
} from "./controller.js";

const router = new Router();

router.get("/api/students", getStudents);
router.get("/api/students/static", getStaticStudents);
router.get("/api/students/:name", getStudentsByName);
router.post("/api/students", postStudents);
router.put("/api/students/:name", putStudents);
router.delete("/api/students/:name", deleteStudents);

export default router;
