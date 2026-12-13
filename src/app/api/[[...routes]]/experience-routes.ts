import { Hono } from "hono";
import status from "http-status";
import { z } from "zod";

import { experienceSchema } from "@/src/definitions/experience-validations";
import dbConnect from "@/src/lib/db";
import { authMiddleware, withHiddenAuth } from "@/src/lib/jwt";
import { zValidator } from "@/src/lib/zod-wrapper";
import { Experience } from "@/src/models/experience-model";

async function bulkReorderExperience(ids: string[]) {
  const operations = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { sortIndex: index + 1 } },
    },
  }));
  await Experience.bulkWrite(operations);
}

const app = new Hono()
  .get("/", withHiddenAuth, async (c) => {
    await dbConnect();
    const withHidden = c.req.query("withHidden") === "true";
    const query = withHidden ? {} : { hide: { $ne: true } };
    const data = await Experience.find(query).sort({ sortIndex: 1 });
    if (!data)
      return c.json({ message: "Error getting experiences!, Try again later" }, status.NOT_FOUND);
    return c.json({
      data,
    });
  })
  .get(
    "/:id",
    zValidator(
      "param",
      z.object({
        id: z.string().optional(),
      })
    ),
    authMiddleware,
    async (c) => {
      const { id } = c.req.valid("param");
      if (!id) {
        return c.json({ error: "Missing experience id" }, status.BAD_REQUEST);
      }
      await dbConnect();
      const data = await Experience.findById(id);
      if (!data) {
        return c.json({ error: "Not Found" }, status.NOT_FOUND);
      }
      return c.json({ data });
    }
  )
  .patch(
    "/reorder",
    authMiddleware,
    zValidator("json", z.object({ ids: z.array(z.string()) })),
    async (c) => {
      await dbConnect();
      const { ids } = c.req.valid("json");
      if (ids.length === 0) {
        return c.json({ message: "No items to reorder" }, status.BAD_REQUEST);
      }
      await bulkReorderExperience(ids);
      return c.json({ success: true }, status.OK);
    }
  )
  .post("/", authMiddleware, zValidator("json", experienceSchema), async (c) => {
    await dbConnect();
    const data = c.req.valid("json");
    if (!data.sortIndex) {
      const maxItem = await Experience.findOne().sort({ sortIndex: -1 }).select("sortIndex");
      data.sortIndex = (maxItem?.sortIndex ?? 0) + 1;
    }
    const exp = await Experience.create(data);
    if (!exp) {
      return c.json({ message: "Error creating experience!, Try again later" }, status.BAD_REQUEST);
    }
    return c.json({
      success: true,
      experience: exp,
    });
  })
  .patch(
    "/:id",
    authMiddleware,
    zValidator(
      "param",
      z.object({
        id: z.string().optional(),
      })
    ),

    zValidator("json", experienceSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      if (!id) {
        return c.json({ error: "Missing id" }, status.BAD_REQUEST);
      }
      await dbConnect();
      const data = c.req.valid("json");
      const existing = await Experience.findById(id);
      if (!existing) {
        return c.json({ message: "experience not found" }, status.BAD_REQUEST);
      }
      if (!data.sortIndex) {
        data.sortIndex = existing.sortIndex;
      }
      const exp = await Experience.findByIdAndUpdate(id, data, { new: true });
      if (!exp) {
        return c.json({ message: "experience not found" }, status.BAD_REQUEST);
      }
      return c.json({
        success: true,
        experience: exp,
      });
    }
  )
  .delete(
    "/:id",
    authMiddleware,
    zValidator(
      "param",
      z.object({
        id: z.string().optional(),
      })
    ),
    async (c) => {
      const { id } = c.req.valid("param");
      if (!id) {
        return c.json({ error: "Missing id" }, status.BAD_REQUEST);
      }
      await dbConnect();
      const exp = await Experience.findByIdAndDelete(id);
      if (!exp) {
        return c.json({ message: "Error deleting experience!, Try again later" }, status.NOT_FOUND);
      }
      await Experience.updateMany(
        { sortIndex: { $gt: exp.sortIndex } },
        { $inc: { sortIndex: -1 } }
      );
      return c.body(null, status.NO_CONTENT);
    }
  );

export default app;
