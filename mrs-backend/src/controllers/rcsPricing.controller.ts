import { Request, Response } from "express";
import mongoose from "mongoose";
import { MSISDN } from "../models/MSISDN";
import RCSPricing from "../models/RCSPricing";
import { ErrorResponse } from "../types/controllers.types";

export const createRCSPricing = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { countryId, countryName, basic, singleRate, session } = req.body;
    if (
      !countryId ||
      !countryName ||
      basic === undefined ||
      singleRate === undefined ||
      session === undefined
    ) {
      return res
        .status(400)
        .json({ message: "All fields are required" } as ErrorResponse);
    }
    const exists = await RCSPricing.findOne({ countryId });
    if (exists) {
      return res
        .status(400)
        .json({ message: "countryId must be unique" } as ErrorResponse);
    }
    const pricing = new RCSPricing({
      countryId,
      countryName,
      basic,
      singleRate,
      session,
    });
    const saved = await pricing.save();
    return res.status(201).json(saved);
  } catch (error: any) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message } as ErrorResponse);
    }
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const getAllRCSPricing = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const all = await RCSPricing.find(
      {},
      { _id: 0, __v: 0, createdAt: 0, updatedAt: 0 }
    ).sort({ countryName: 1 });
    return res.status(200).json(all);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const getRCSPricingById = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    const pricing = await RCSPricing.findOne({ countryId: id });
    if (!pricing) {
      return res
        .status(404)
        .json({ message: "RCSPricing not found" } as ErrorResponse);
    }
    return res.status(200).json(pricing);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const updateRCSPricing = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    const { countryId, countryName, basic, singleRate, session } = req.body;
    const pricing = await RCSPricing.findOne({ countryId: id });
    if (!pricing) {
      return res
        .status(404)
        .json({ message: "RCSPricing not found" } as ErrorResponse);
    }
    if (countryId !== undefined) pricing.countryId = countryId;
    if (countryName !== undefined) pricing.countryName = countryName;
    if (basic !== undefined) pricing.basic = basic;
    if (singleRate !== undefined) pricing.singleRate = singleRate;
    if (session !== undefined) pricing.session = session;
    try {
      const updated = await pricing.save();
      return res.status(200).json(updated);
    } catch (error: any) {
      if (error.name === "ValidationError") {
        return res
          .status(400)
          .json({ message: error.message } as ErrorResponse);
      }
      throw error;
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const deleteRCSPricing = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    const pricing = await RCSPricing.findOne({ countryId: id });
    if (!pricing) {
      return res
        .status(404)
        .json({ message: "RCSPricing not found" } as ErrorResponse);
    }
    await pricing.deleteOne();
    return res.status(200).json({ message: "RCSPricing deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const getAudienceCountriesCount = async (
  req: Request,
  res: Response
): Promise<any> => {
  const { audience } = req.params;

  if (!audience) {
    return res.status(400).json({ error: "audience is required" });
  }

  try {
    const result = await MSISDN.aggregate([
      {
        $match: {
          audience: new mongoose.Types.ObjectId(audience),
          rbm_enabled: true,
          is_valid_msisdn: true,
        },
      },
      {
        $group: {
          _id: {
            country: "$country",
            number: "$number",
          },
        },
      },
      {
        $group: {
          _id: "$_id.country",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          country: "$_id",
          count: 1,
        },
      },
    ]);

    return res.json(result);
  } catch (err) {
    console.error("Aggregation error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
