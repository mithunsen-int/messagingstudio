import { RequestHandler } from "express";
import path from "path";
import Brand from "../models/Brand";

export const createBrand: RequestHandler = async (req, res) => {
  try {
    const { name, description, website, privacyPolicy, termsOfService } =
      req.body;
    // logo is now handled as a file
    if (!name || !description || !website) {
      return res
        .status(400)
        .json({ error: "Name, description, and website are required" });
    }
    let logoPath = "";
    if (req.files?.logo) {
      const logoFile = Array.isArray(req.files.logo)
        ? req.files.logo[0]
        : req.files.logo;
      const fileName = `${Date.now()}_${logoFile.name.replace(/\s+/g, "_")}`;
      const savePath = path.join(
        __dirname,
        "../../public/brand-logos",
        fileName
      );
      await logoFile.mv(savePath);
      logoPath = `/brand-logos/${fileName}`;
    }
    const brand = new Brand({
      name,
      description,
      website,
      logo: logoPath,
      privacyPolicy,
      termsOfService,
    });
    await brand.save();
    res.status(201).json(brand);
  } catch (error) {
    res.status(500).json({ error: "Failed to create brand", details: error });
  }
};

export const updateBrand: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: "Invalid brand ID" });
    }
    const { name, description, website, privacyPolicy, termsOfService } =
      req.body;
    if (!name || !description || !website) {
      return res
        .status(400)
        .json({ error: "Name, description, and website are required" });
    }
    let logoPath = undefined;
    if (req.files?.logo) {
      const logoFile = Array.isArray(req.files.logo)
        ? req.files.logo[0]
        : req.files.logo;
      const fileName = `${Date.now()}_${logoFile.name.replace(/\s+/g, "_")}`;
      const savePath = path.join(
        __dirname,
        "../../public/brand-logos",
        fileName
      );
      await logoFile.mv(savePath);
      logoPath = `/brand-logos/${fileName}`;
    }
    const updateData: any = {
      name,
      description,
      website,
      privacyPolicy,
      termsOfService,
    };
    if (logoPath) updateData.logo = logoPath;
    const updated = await Brand.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ error: "Brand not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update brand", details: error });
  }
};
