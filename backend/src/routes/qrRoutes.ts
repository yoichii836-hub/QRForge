import { Router } from "express";
import { qrController } from "../controllers/qrController";
import { uploadController } from "../controllers/uploadController";
import { requireAuth } from "../middleware/auth";
import { upload } from "../middleware/upload";

const router = Router();

router.use(requireAuth);

router.post("/preview", qrController.previewDraft);
router.post("/readability", qrController.readability);
router.post("/upload-logo", upload.single("logo"), uploadController.uploadLogo);

router.get("/", qrController.list);
router.post("/", qrController.create);
router.get("/:id", qrController.getOne);
router.put("/:id", qrController.update);
router.delete("/:id", qrController.remove);

router.post("/:id/duplicate", qrController.duplicate);
router.get("/:id/svg", qrController.preview);
router.get("/:id/export/:format", qrController.export);
router.post("/:id/share", qrController.share);

router.post("/:id/destination", qrController.updateDestination);
router.get("/:id/versions", qrController.listVersions);
router.post("/:id/versions/:versionId/restore", qrController.restoreVersion);

router.get("/:id/history", qrController.history);
router.get("/:id/analytics", qrController.analytics);

export default router;
