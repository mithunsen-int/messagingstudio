import { Request, Response } from "express";
import { success, error } from "../../lib/responseHandler";
import { Invoice } from "../../models/Invoice";
import { User } from "../../models/userModel";
import { Subscription } from "../../models/Subscription";
import { PDFDocument } from "pdf-lib";
import { format } from "date-fns";
import { Wallet } from "../../models/Wallet";
import Stripe from "stripe";
import { createNewCustomerSession } from "../../services/stripe/stripe.service";
import { getUserWalletBalance } from "../../utils/plan";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

/**
 * Gets a list of invoices for the authenticated user
 * @param req Express Request object containing user authentication and query parameters:
 *            - page: Page number for pagination (default: 1)
 *            - limit: Number of items per page (default: 10)
 *            - type: Filter by invoice status ('Paid' or 'Unpaid')
 *            - search: Search term to filter invoices
 * @param res Express Response object
 * @returns Success response with:
 *          - invoices: Array of invoice documents
 *          - totalPaid: Count of paid invoices
 *          - totalUnpaid: Count of unpaid invoices
 *          - pagination: Object containing pagination details
 *          Or error response if operation fails
 */
export const getInvoiceList = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const type = (req.query.type as string) || "";
    const search = (req.query.search as string) || "";
    const regex = new RegExp(search, "i");
    const { sortBy = 'date', order = 'desc' } = req.query;
    const sortOrder = order === 'asc' ? 1 : -1;

    const totalInvoices = await Invoice.countDocuments({ user: user });
    const totalPaid = await Invoice.countDocuments({
      user: user,
      status: "Paid",
    });
    const totalUnpaid = await Invoice.countDocuments({
      user: user,
      status: "Unpaid",
    });
    const totalPages = Math.ceil(totalInvoices / limit);

    const invoiceList = await Invoice.find({
      user: user,
      ...(type && { status: type }),
      /* ...(search && {
        $or: [{ invoiceId: regex }, { status: regex }],
      }), */
    })
      .skip(skip)
      .limit(limit)
      .sort({ [sortBy as string]: sortOrder });

    const filteredInvoiceList = invoiceList.filter((invoice: any) => {
      const formattedDate = format(new Date(invoice.date * 1000), "dd.MM.yyyy");
      return (
        formattedDate.includes(search) ||
        invoice.amount.toString().includes(search) ||
        invoice._id.toString().includes(search)
      ); // exact or partial match
    });

    return success(
      res,
      {
        invoices: filteredInvoiceList,
        totalPaid,
        totalUnpaid,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: totalInvoices,
          itemsPerPage: limit,
        },
      },
      "Invoice list fetched successfully",
      200
    );
  } catch (err) {
    console.error(err);
    return error(res, err as Error, "Failed to get invoice list", 500);
  }
};

/**
 * Gets the subscribed plan for the authenticated user
 * @param req Express Request object containing user authentication
 * @param res Express Response object
 * @returns Success response with subscribed plan details, or error response if:
 *          - No subscription found
 *          - Subscription is cancelled
 */
export const getSubscribedPlan = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    const userData = await User.findOne({ _id: user });
    const subscriptions = await Subscription.findOne({
      userId: userData?._id,
    }).sort({ createdAt: -1 });
    
    if (!subscriptions || subscriptions?.status === "Cancelled") {
      return success(res, {}, "No subscription found", 200);
    }

    return success(
      res,
      subscriptions,
      "Subscribed plan fetched successfully",
      200
    );
    //return success(res, '', "Subscribed plan fetched successfully", 200);
  } catch (err) {
    console.error(err);
    return error(res, err as Error, "Failed to get subscribed plan", 500);
  }
};

/**
 * Downloads and merges all invoices for the authenticated user into a single PDF
 * @param req Express Request object containing user authentication
 * @param res Express Response object
 * @returns Success response with merged PDF file download, or error response if:
 *          - No invoices found
 *          - PDF merging fails
 *          - Download fails
 */
export const downloadAllInvoices = async (req: Request, res: Response) => {
  // try {
  //   const user = req.user;
  //   const invoices = await Invoice.find({ user: user });

  //   if (invoices.length === 0) {
  //     return success(res, {}, "No invoices found", 200);
  //   }

  //   const pdfUrls = invoices.map((invoice: any) => invoice.invoicePdf);
  //   const mergedPdf = await PDFDocument.create();

  //   let i = 0;
  //   for (const url of pdfUrls) {
  //     console.log(`Adding ${i + 1} of ${pdfUrls.length} invoices...`);
  //     const response = await axios.get(url, { responseType: "arraybuffer" });
  //     const pdfBytes = response.data;

  //     const pdf = await PDFDocument.load(pdfBytes);
  //     const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());

  //     copiedPages.forEach((page) => mergedPdf.addPage(page));
  //     i++;
  //   }

  //   const mergedPdfBytes = await mergedPdf.save();
  //   const pdfBytes = Buffer.from(mergedPdfBytes);
  //   res.set({
  //     "Content-Type": "application/pdf",
  //     "Content-Disposition": 'attachment; filename="sample.pdf"',
  //     "Content-Length": pdfBytes.length,
  //   });

  //   res.send(pdfBytes);
  // } catch (err) {
  //   console.error(err);
  //   return error(res, err as Error, "Failed to download all invoices", 500);
  // }
};

/**
 * Gets the balance of the authenticated user's wallet
 * @param req Express Request object containing user authentication
 * @param res Express Response object
 * @returns Success response with wallet balance, or error response if:
 *          - No wallet found
 */
export const getWalletBalance = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const walletBalance = await getUserWalletBalance(user);    
    return success(
      res,
      { balance: walletBalance },
      "Wallet balance fetched successfully",
      200
    );
  } catch (err) {
    console.error(err);
    return error(res, err as Error, "Failed to get wallet balance", 500);
  }
};

/**
 * Creates a customer session for the authenticated user
 * @param req Express Request object containing user authentication and email
 * @param res Express Response object
 * @returns Success response with customer session client secret, or error response if:
 *          - Failed to create customer session
 */
export const createCustomerSession = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const type = req.body.type;

    if(type !== 'wallet' && type !== 'subscription') {
      return error(res, new Error("Invalid type"), "Invalid type", 400);
    }

    const userData = await User.findOne({ _id: user });
    if (!userData) {
      return error(res, new Error("User not found"), "User not found", 404);
    }
    const clientSecret = await createNewCustomerSession(userData, type);
    return success(res, { clientSecret: clientSecret }, "Customer session created successfully", 200);
  } catch (err) {
    console.error(err);
    return error(res, err as Error, "Failed to create customer session", 500);
  }
};