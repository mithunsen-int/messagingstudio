import bodyParser from "body-parser";
import cors from "cors";
import express from "express";
import session from "express-session";
import mime from "mime-types";
import mongoose, { ObjectId } from "mongoose";
import passport from "passport";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./swagger";
//import './passportConfig'; // import passport configuration
import RedisStore from "connect-redis";
import fileUpload from "express-fileupload";
import fs from "fs";
import { Strategy as LocalStrategy } from "passport-local";
import path from "path";
import puppeteer from "puppeteer";
import { createClient } from "redis";
import { MobucksIdParameters, jsonRenderer } from "./lib/jsonRenderer";
import { sendMail } from "./lib/sendMail";
import { Uploader } from "./lib/uploader";
import { Design } from "./models/Design";
import { Edge } from "./models/Edge";
import { Flow } from "./models/Flow";
import { Folder } from "./models/Folder";
import { Image } from "./models/Image";
import { Message } from "./models/Message";
import { User } from "./models/userModel"; // import user model
import { VideoExport } from "./models/VideoExport";
import agentRouter from "./routes/agent.route";
import audienceRouter from "./routes/audience.route";
import brandRouter from "./routes/brand.route";
import campaignRouter from "./routes/campaign.route";
import paymentRouter from "./routes/payment.route";
import planRouter from "./routes/plan.route";
import rcsPricingRouter from "./routes/rcsPricing.route";
import { resetPasswordTemplate } from "./templates/email/reset-password";
import { CarouselCard, Suggestion } from "./types";

const Queue = require("bull");
const { PuppeteerScreenRecorder } = require("puppeteer-screen-recorder");

// Load environment variables from .env file
import dotenv from "dotenv";
import { initWebSocketServer } from "./lib/websocketServer";
import { swaggerAuthMiddleware } from "./middlewares/authMiddleware";
import { Campaign } from "./models/Campaign";

const env = process.env.NODE_ENV || "development";
switch (env) {
  case "development":
    dotenv.config({ path: ".env.development" });
    break;
  case "test":
    dotenv.config({ path: ".env.test" });
    break;
  case "staging":
    dotenv.config({ path: ".env.staging" });
    break;
  case "production":
    dotenv.config({ path: ".env.production" });
    break;
  default:
    throw new Error(`Unknown environment: ${env}`);
}

console.log("NODE_ENV", process.env.NODE_ENV);
// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/mobucks")
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log("Error connecting to MongoDB", err);
  });

//Connect to Redis
const redisClient = createClient({ url: process.env.REDIS_URL });

redisClient
  .connect()
  .catch(console.error)
  .then(() => {
    console.log("Connected to Redis");
  });

passport.use(new LocalStrategy(User.authenticate()));

// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

const app = express();

app.use(
  cors({
    origin: [process.env.FRONTEND_DOMAIN, process.env.DOCS_DOMAIN].filter(
      (v): v is string => typeof v === "string"
    ),
    credentials: true,
  })
);

// Serve Swagger documentation
// Protect Swagger docs in production
app.use(
  "/ms-api-docs",
  swaggerAuthMiddleware,
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
);

app.use(
  "/payment/stripe-webhook",
  bodyParser.raw({ type: "application/json" })
);
app.use(bodyParser.json());
app.use(
  session({
    store: new RedisStore({ client: redisClient }),
    secret: "mosecret",
    resave: false,
    saveUninitialized: true,
  })
);
app.use(passport.initialize());
app.use(passport.session());
app.use(fileUpload());
app.use("/campaigns", campaignRouter);
app.use("/brands", brandRouter);
app.use("/campaign/agents", agentRouter);
app.use("/campaign/audience", audienceRouter);
app.use("/payment", paymentRouter);
app.use("/rcs-pricing", rcsPricingRouter);
app.use("/plan", planRouter);

app.get("/", (req, res) => {
  res.send("Hello MobucksRMStudio");
});

app.post("/signup", async (req, res) => {
  var { email, username, password, firstName, lastName, clientId } = req.body;

  if (!email) {
    return res.status(400).send("Email required");
  }
  if (!username) {
    return res.status(400).send("Username required");
  }
  if (!password) {
    return res.status(400).send("Password required");
  }
  if (!firstName) {
    return res.status(400).send("First name required");
  }
  if (!lastName) {
    lastName = "";
  }
  if (!clientId) {
    return res.status(400).send("Invite Code is required");
  }

  if (clientId.toUpperCase() !== "RCS25") {
    return res.status(400).send("Invalid Invite Code");
  }

  // Check if user already exists
  const existingUser = await User.findOne({ username: username.toLowerCase() });
  if (existingUser) {
    return res
      .status(400)
      .send({ error: "A user with that email already exists." });
  }

  User.register(
    new User({ username: username, clientId: 155, firstName: firstName }),
    password,
    function (err: any, account: any) {
      if (err) {
        return res.status(400).send({ error: err.message });
      }

      passport.authenticate("local")(req, res, function () {
        return res.send({ user: account });
      });
    }
  );
});

app.post("/account/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const ReqUser = req.user as {
    _id: string;
    username: string;
    firstName: string;
    clientId: string;
    phone?: string;
    newsletterBool?: boolean;
    mobileMarketingBool?: boolean;
    profilePicture?: string;
  };

  if (req.params.id !== ReqUser._id.toString()) {
    return res.status(403).send("Forbidden");
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).send("User not found");
  }
  const { name, email } = req.body;
  if (!name && !email) {
    return res.status(400).send("Nothing to update");
  }
  try {
    if (name) user.firstName = name;
    if (email) user.username = email;
    if (req.body.phone) user.phone = req.body.phone;
    if (req.body.newsletterBool !== undefined) {
      user.newsletterBool = req.body.newsletterBool;
    }
    if (req.body.mobileMarketingBool !== undefined) {
      user.mobileMarketingBool = req.body.mobileMarketingBool;
    }
    if (req.body.profilePicture) {
      user.profilePicture = req.body.profilePicture;
    }
    await user.save();
    res.send({ message: "Account updated", user });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/account/:id/password", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send({ error: "Unauthorized" });
  }
  const ReqUser = req.user as {
    _id: string;
    username: string;
    firstName: string;
    clientId: string;
    phone?: string;
    newsletterBool?: boolean;
    mobileMarketingBool?: boolean;
  };
  if (req.params.id !== ReqUser._id.toString()) {
    return res.status(403).send({ error: "Forbidden" });
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).send({ error: "User not found" });
  }
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).send({ error: "Old and new password required" });
  }
  user.authenticate(
    oldPassword,
    (err: Error | null, authenticated: boolean) => {
      if (err || !authenticated) {
        return res.status(400).send({ error: "Old password incorrect" });
      }
      user.setPassword(newPassword, async (err: Error | null) => {
        if (err)
          return res.status(500).send({ error: "Could not update password" });
        await user.save();
        res.send({ message: "Password updated successfully" });
      });
    }
  );
});

//Delete account
app.post("/account/:id/delete", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).send("User not found");
  }
  try {
    user.deletedAt = new Date();
    await user.save();
    req.logout((err) => {
      if (err) {
        console.error("Error logging out", err);
        return res.status(500).send("Error logging out");
      }
      res.send({ message: "Account deleted successfully" });
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/profile/:id", async (req, res) => {
  console.log("test");
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).send("User not found");
  }
  const { email, username, password, firstName, clientId } = req.body;
  console.log("user", user);

  // User.updateOne(new User({ username : username, clientId: clientId, firstName:firstName }), password, function(err : any, account : any) {
  //     if (err) {
  //         return res.status(400).send({ error : err.message});
  //     }
  //     passport.authenticate('local')(req, res, function () {
  //         return res.send({user : account });
  //     });
  // });
});

app.post("/login", (req, res, next) => {
  passport.authenticate("local", (err: any, user: any, info: any) => {
    if (err) {
      console.error("Error in Passport middleware", err);
      return next(err);
    }
    if (!user) {
      console.warn("Authentication failed:", info);
      return res.status(401).send(info);
    }

    // if accont not deleted
    if (user.deletedAt) {
      return res.status(403).send("Account has been deleted");
    }

    req.logIn(user, (err) => {
      if (err) {
        console.error("Error logging in", err);
        return next(err);
      }
      return res.status(200).send({});
    });
  })(req, res, next);
});

app.get("/logout", async (req, res) => {
  req.logout({}, (err) => {
    if (err) {
      console.warn(err);
      res.status(500).send("Error logging out");
    }
    //res.redirect('/');
    res.status(200).send({ status: "logged out" });
  });
});

app.get("/user", async (req, res) => {
  //console.log(req);
  if (req.isAuthenticated()) {
    res.send(req.user);
  } else {
    res.status(401).send("Unauthorized");
  }
});

app.get("/designs", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  try {
    const designs = await Design.find({
      user: req.user,
      deleted: false,
    }).lean();
    res.send(designs);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.get("/search", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  if (!req.query.query) {
    return res.status(400).send("Query required");
  }
  try {
    // searches design by name looking for a get parameter query
    const designs = await Design.find({
      user: req.user,
      name: { $regex: req.query.query, $options: "i" },
    }).lean();
    res.send(designs);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

/* FOLDERS and file management */
app.get("/folders", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const folders = await Folder.find({
    user: req.user,
    deleted: { $ne: true },
    folder: null,
  }).lean();
  res.send(folders);
});

app.post("/folders", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const { name, folder } = req.body;
  if (!name) {
    return res.status(400).send("Folder name required");
  }
  try {
    const newfolder = new Folder({ name, user: req.user });
    if (folder) {
      const parentFolder = await Folder.findById(folder);
      if (!parentFolder) {
        return res.status(404).send("Parent folder not found");
      }
      newfolder.folder = parentFolder;
    }
    await newfolder.save();
    res.send(newfolder);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.get("/folders/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const folder = await Folder.findById(req.params.id).lean();
  res.send(folder);
});

app.post("/folders/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const folder = await Folder.findById(req.params.id);
  if (!folder) {
    return res.status(404).send("Folder not found");
  }
  const { name, parent, deleted } = req.body;
  if (!name && !parent && !deleted) {
    return res.status(400).send("Nothing to update");
  }
  try {
    if (name) {
      folder.name = name;
    }
    if (parent) {
      const parentFolder = await Folder.findById(parent);
      if (!parentFolder) {
        return res.status(404).send("Parent folder not found");
      }
      folder.folder = parentFolder;
    }
    if (deleted != undefined) {
      folder.deleted = deleted;
      await Campaign.updateMany({ folderId: folder._id }, { folderId: null });
      await Design.updateMany({ folder: folder._id }, { folder: null });
    }
    await folder.save();
    res.send(folder);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/designs", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const { name, botDescription, botProfilePicture, folder } = req.body;
  if (!name) {
    return res.status(400).send("Design name required");
  }
  const design = new Design({
    name,
    bot_name: name,
    bot_profile_picture: botProfilePicture,
    bot_description: botDescription,
    user: req.user,
  });
  try {
    if (folder) {
      const parentFolder = await Folder.findById(folder);
      if (!parentFolder) {
        return res.status(404).send("Parent folder not found");
      }
      design.folder = parentFolder;
    }
    await design.save();
    res.send(design);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/designs/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const design = await Design.findById(req.params.id);
  if (!design) {
    return res.status(404).send("Design not found");
  }
  const {
    name,
    bot_name,
    bot_profile_picture,
    bot_description,
    first_flow,
    folder,
    deleted,
    metadata,
  } = req.body;
  if (
    !name &&
    !bot_name &&
    !bot_profile_picture &&
    !bot_description &&
    !first_flow &&
    !metadata &&
    !folder &&
    (deleted == undefined || deleted == null)
  ) {
    return res.status(400).send("Nothing to update");
  }
  try {
    if (name) {
      design.name = name;
    }
    if (bot_name) {
      design.bot_name = bot_name;
    }
    if (bot_profile_picture) {
      design.bot_profile_picture = bot_profile_picture;
    }
    if (bot_description) {
      design.bot_description = bot_description;
    }
    if (first_flow) {
      const first_flow_obj = await Flow.findById(first_flow);
      design.first_flow = first_flow_obj;
    }
    if (folder) {
      console.log("changing folder");
      if (folder != "root") {
        const parentFolder = await Folder.findById(folder);
        if (!parentFolder) {
          return res.status(404).send("Parent folder not found");
        }
        design.folder = parentFolder;
      } else {
        design.folder = undefined;
      }
    }
    if (metadata) {
      design.metadata = metadata;
    }
    if (deleted != undefined && deleted != null) {
      design.deleted = deleted;
    }
    await design.save();
    res.send(design);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/designs/:id/clone", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const design = await Design.findById(req.params.id);
  const { name, folder, bot_description } = req.body;
  if (!design) {
    return res.status(404).send("Design not found");
  }
  try {
    // Step 2: Clone design
    const clonedDesign = new Design({
      ...design._doc,
      _id: new mongoose.Types.ObjectId(), // create a new ID
      flows: [], // initially empty
      edges: [], // initially empty
      created_at: Date.now(),
      updated_at: Date.now(),
    });

    await clonedDesign.save();
    clonedDesign.name = clonedDesign.name + " (copy)";
    await clonedDesign.save();

    // Maps to keep track of old and new IDs for flows and edges
    const flowIdMap: { [key: string]: string } = {};
    const edgeIdMap: { [key: string]: string } = {};

    // Step 3: Clone flows and associated messages
    for (const flow_id of design.flows) {
      const flow = await Flow.findOne({ _id: flow_id });
      // Clone flow
      const clonedFlow = new Flow({
        ...flow._doc,
        _id: new mongoose.Types.ObjectId(),
        messages: [], // initially empty
        design: clonedDesign._id,
      });
      await clonedFlow.save();

      // Clone messages
      const original_messages = await Message.find({ flow });
      //loop through the messages and add them
      for (const message of original_messages) {
        const clonedMessage = new Message({
          ...message._doc,
          _id: new mongoose.Types.ObjectId(),
          flow: clonedFlow._id,
        });
        await clonedMessage.save();
        clonedFlow.messages.push(clonedMessage);
        await clonedFlow.save();
        console.log(clonedFlow);
      }

      await clonedFlow.save();

      flowIdMap[flow_id] = clonedFlow._id.toString(); // keep track of mapping
      clonedDesign.flows.push(clonedFlow._id);
      await clonedDesign.save();
    }

    await clonedDesign.save();

    // Step 4: Clone edges
    for (const edge_id of design.edges) {
      const edge = await Edge.findOne({ _id: edge_id });
      const clonedEdge = new Edge({
        ...edge._doc,
        _id: new mongoose.Types.ObjectId(),
        source: flowIdMap[edge.source.toString()], // map to new source flow ID
        target: flowIdMap[edge.target.toString()], // map to new target flow ID
        design: clonedDesign._id,
      });

      await clonedEdge.save();

      edgeIdMap[edge._id.toString()] = clonedEdge._id.toString(); // keep track of mapping
      clonedDesign.edges.push(clonedEdge._id);
    }

    if (name) {
      clonedDesign.name = name;
    }
    if (bot_description) {
      clonedDesign.bot_description = bot_description;
    }
    if (folder) {
      const parentFolder = await Folder.findById(folder);
      if (!parentFolder) {
        return res.status(404).send("Parent folder not found");
      }
      clonedDesign.folder = parentFolder;
    } else {
      clonedDesign.folder = undefined;
    }
    await clonedDesign.save();

    if (design && design.first_flow) {
      //don't forget the first flow!
      clonedDesign.first_flow = flowIdMap[design.first_flow.toString()];
      await clonedDesign.save();
    }

    res.status(201).send(clonedDesign);
  } catch (error) {
    console.error("Error cloning design:", error);
    res.status(500).send("Internal Server Error");
  }
});

app.get("/designs/:id", async (req, res) => {
  // if (!req.isAuthenticated()) {
  //     return res.status(401).send('Unauthorized');
  // }
  const design = await Design.findById(req.params.id).lean();
  if (!design) {
    return res.status(404).send("Design not found");
  }
  res.send(design);
});

app.get("/flows/:id", async (req, res) => {
  // if (!req.isAuthenticated()) {
  //     return res.status(401).send('Unauthorized');
  // }
  if (
    !req.params.id ||
    req.params.id === null ||
    req.params.id == "undefined" ||
    req.params.id == "null"
  ) {
    return res.status(400).send("Flow ID required");
  }
  try {
    const flow = await Flow.findById(req.params.id);
    if (!flow) {
      return res.status(404).send("Flow not found");
    }
    //console.log(flow)
    res.send(flow);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.get("/flows/:id/id", async (req, res) => {
  //it returns the unique mobucks ID for the given flow (aka message)
  //used to render in the frontend the unique IDs exposed in the JSON export
  if (
    !req.params.id ||
    req.params.id === null ||
    req.params.id == "undefined" ||
    req.params.id == "null"
  ) {
    return res.status(400).send("Flow ID required");
  }
  try {
    const flow = await Flow.findById(req.params.id);
    if (!flow) {
      console.warn("Flow not found");
      return res.status(404).send("Flow not found");
    }
    const message = await Message.findById(flow.messages[0]);
    if (!message) {
      console.warn("Message not found");
      return res.status(404).send("Message not found");
    }
    var edge = null;
    var suggestion_text = undefined;
    if (req.query.edge_id) {
      edge = await Edge.findById(req.query.edge_id);
    }
    if (req.query.suggestion_text) {
      suggestion_text = req.query.suggestion_text as string;
    }
    const id = jsonRenderer.createUniqueMobucksId(
      new MobucksIdParameters(flow, edge, message, suggestion_text)
    );
    res.send({ id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/designs/:id/flows", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const design = await Design.findById(req.params.id);
  if (!design) {
    return res.status(404).send("Design not found");
  }
  try {
    var { name, position_x, position_y } = req.body;
    if (!name) {
      name = "New Flow";
    }
    if (!position_x) {
      position_x = 0;
    }
    if (!position_y) {
      position_y = 0;
    }
    const flow = new Flow({ name, position_x, position_y, design });
    await flow.save();
    design.flows.push(flow);
    await design.save();
    res.send({ _id: flow._id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/flows/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const flow = await Flow.findById(req.params.id);
  if (!flow) {
    return res.status(404).send("Flow not found");
  }
  try {
    var { name, position_x, position_y } = req.body;
    if (!name) {
      name = "New Flow";
    }
    if (!position_x) {
      position_x = 0;
    }
    if (!position_y) {
      position_y = 0;
    }
    flow.name = name;
    flow.position_x = position_x;
    flow.position_y = position_y;
    await flow.save();
    res.send({ _id: flow._id });
  } catch (err) {
    console.log(err);
    res.status(404).send("Flow not found");
  }
});

app.delete("/flows/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  try {
    const flow = await Flow.findById(req.params.id);
    if (!flow) {
      return res.status(404).send("Flow not found");
    }
    const design = await Design.findById(flow.design);
    if (!design) {
      return res.status(404).send("Design not found");
    }
    //delete the messages inside the flow
    const messages = await Message.find({ flow: flow });
    for (let message of messages) {
      await Message.deleteOne({ _id: message._id });
    }
    design.flows.pull(flow);
    if (design.first_flow == flow) {
      design.first_flow = undefined;
    }
    await design.save();
    //we should delete all of the edges that starting from here or that arrived here
    const connectedEges = await Edge.find({
      $or: [{ source: flow }, { target: flow }],
    });
    //delete all of the connected edges
    for (let edge of connectedEges) {
      await Edge.deleteOne({ _id: edge._id });
      design.edges.pull(edge);
    }
    if (connectedEges.length > 0) {
      await design.save();
    }
    await Flow.deleteOne({ _id: flow._id });
    res.send({ _id: "deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/flows/:id/messages", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  var flow;
  try {
    flow = await Flow.findById(req.params.id);
    if (!flow) {
      return res.status(404).send("Flow not found");
    }
    var { text, from_bot, rich_message, type, metadata } = req.body;
    if (!text) {
      text = undefined;
    }
    if (!from_bot) {
      from_bot = false;
    }
    if (!rich_message) {
      rich_message = undefined;
    }
    if (!type) {
      type = "text";
    }
    if (!metadata || metadata == "undefined") {
      metadata = undefined;
    }
    let message = new Message({ text, from_bot, rich_message, flow, type });
    if (metadata) {
      message.metadata = metadata;
    }
    await message.save();
    flow.name = await flowNameFromMessage(message);
    flow.messages.push(message);
    if (flow.type != fromMessageToNodeType(message)) {
      flow.type = fromMessageToNodeType(message);
    }
    await flow.save();
    res.send({ _id: message._id });
  } catch (err) {
    console.log(err);
    res.status(404).send("Flow not found");
  }
});

app.post("/messages/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const message = await Message.findById(req.params.id);
  if (!message) {
    return res.status(404).send("Message not found");
  }
  try {
    var { text, from_bot, rich_message, type, metadata } = req.body;
    if (!text) {
      text = undefined;
    }
    if (!from_bot) {
      from_bot = false;
    }
    if (!rich_message) {
      rich_message = undefined;
    }
    if (!type) {
      type = "text";
    }
    if (!metadata || metadata == "undefined") {
      metadata = undefined;
    }
    message.text = text;
    message.from_bot = from_bot;
    message.rich_message = rich_message;
    message.type = type;
    if (metadata) {
      message.metadata = metadata;
    }
    const flow = await Flow.findById(message.flow);
    if (!flow) {
      return res.status(404).send("Flow not found");
    }
    await message.save();
    var saveFlow = false;
    if (flow.type != fromMessageToNodeType(message)) {
      flow.type = fromMessageToNodeType(message);
      saveFlow = true;
    }
    const newName = await flowNameFromMessage(message);
    if (flow.name != newName) {
      flow.name = newName;
      saveFlow = true;
    }
    if (saveFlow) {
      await flow.save();
    }
    res.send({ _id: message._id });
  } catch (err) {
    console.log(err);
    res.status(404).send("Message not found");
  }
});

app.get("/messages/:id", async (req, res) => {
  // if (!req.isAuthenticated()) {
  //     return res.status(401).send('Unauthorized');
  // }
  const message = await Message.findById(req.params.id);
  if (!message) {
    return res.status(404).send("Message not found");
  }
  res.send(message);
});

app.get("/designs/:id/edges", async (req, res) => {
  // if (!req.isAuthenticated()) {
  //     return res.status(401).send('Unauthorized');
  // }
  const design = await Design.findById(req.params.id);
  if (!design) {
    return res.status(404).send("Design not found");
  }
  const edges = await Edge.find({ design: design }).lean();
  res.send(edges);
});

app.post("/designs/:id/edges", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const design = await Design.findById(req.params.id);
  if (!design) {
    return res.status(404).send("Design not found");
  }
  var { source, target, source_handle } = req.body;
  if (!source) {
    return res.status(400).send("Source is mandatory");
  }
  if (!target) {
    return res.status(400).send("Target is mandatory");
  }
  if (!source_handle) {
    throw new Error("Source handle is mandatory");
  }
  try {
    const sourceFlow = await Flow.findById(source);
    if (!sourceFlow) {
      return res.status(404).send("Source flow not found");
    }

    const targetFlow = await Flow.findById(target);
    if (!targetFlow) {
      return res.status(404).send("Target flow not found");
    }
    //check if the sourceflow has a message with suggestions. If so, the label of the edge is the text of the choice
    const label = await findSourceGivenEdgeIdAndFlow(
      source_handle,
      sourceFlow,
      targetFlow,
      undefined,
      false
    );
    let edge = new Edge({
      source,
      target,
      design,
      sourceHandle: source_handle,
      label,
    });
    await edge.save();
    await findSourceGivenEdgeIdAndFlow(
      source_handle,
      sourceFlow,
      targetFlow,
      edge
    ); //call it again to save the data inside the message
    design.edges.push(edge);
    await design.save();
    res.send({ _id: edge._id, source: sourceFlow._id, target: targetFlow._id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

app.post("/designs/:id/delete-edges-by-source-handles", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  const design = await Design.findById(req.params.id);
  if (!design) {
    return res.status(404).send("Design not found");
  }
  const { sourceHandles } = req.body;
  if (!sourceHandles || !Array.isArray(sourceHandles)) {
    return res.status(400).send("Invalid source handles");
  }
  try {
    // Find all matching edges first
    const edgesToDelete = await Edge.find({
      design: design._id,
      sourceHandle: { $in: sourceHandles },
    }).select("_id");

    // Delete the edges
    await Edge.deleteMany({
      design: design._id,
      sourceHandle: { $in: sourceHandles },
    });

    // Remove their IDs from the design.edges array
    if (edgesToDelete.length > 0) {
      const edgeIds = edgesToDelete.map((e: { _id: ObjectId }) => e._id);
      design.edges = design.edges.filter(
        (eid: typeof Edge) =>
          !edgeIds.some((id: ObjectId) => id.toString() === eid.toString())
      );
      await design.save();
    }
    res.send({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

app.get("/flows/:id/edges", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  try {
    const flow = await Flow.findById(req.params.id);
    if (!flow) {
      return res.status(404).send("Flow not found");
    }
    const source_edges = await Edge.find({ source: flow }).lean();
    const target_edges = await Edge.find({ target: flow }).lean();
    res.send({ source: source_edges, target_edges: target_edges });
  } catch (err) {
    console.error(err);
    return res.status(400).send("Invalid flow id");
  }
});

app.get("/edges/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  try {
    const edge = await Edge.findById(req.params.id);
    if (!edge) {
      return res.status(404).send("Edge not found");
    }
    res.send({
      _id: edge._id,
      source: edge.source._id,
      target: edge.target._id,
      design: edge.design._id,
      label: edge.label,
      type: edge.type,
      sourceHandle: edge.sourceHandle,
    });
  } catch (err) {
    return res.status(400).send("Invalid edge id");
  }
});

app.post("/edges/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  if (!req.params.id || req.params.id == "undefined") {
    return res.status(400).send("Edge id is mandatory");
  }
  const edge = await Edge.findById(req.params.id);
  if (!edge) {
    return res.status(404).send("Edge not found");
  }
  var { source, target, source_handle } = req.body;
  if (!source) {
    return res.status(400).send("Source is mandatory");
  }
  if (!target) {
    return res.status(400).send("Target is mandatory");
  }
  if (!source_handle) {
    source_handle = "default_0";
  }
  try {
    const sourceFlow = await Flow.findById(source);
    if (!sourceFlow) {
      return res.status(404).send("Source flow not found");
    }
    const targetFlow = await Flow.findById(target);
    if (!targetFlow) {
      return res.status(404).send("Target flow not found");
    }
    const label = await findSourceGivenEdgeIdAndFlow(
      source_handle,
      sourceFlow,
      targetFlow,
      edge
    );
    edge.source = source;
    edge.target = target;
    edge.sourceHandle = source_handle;
    if (label) {
      edge.label = label;
    }
    await edge.save();
    res.send({ _id: edge._id, source: sourceFlow._id, target: targetFlow._id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

const findSourceGivenEdgeIdAndFlow = async (
  source_handle: string,
  sourceFlow: typeof Flow,
  targetFlow: typeof Flow,
  edge: typeof Edge = undefined,
  updateMessage: boolean = true
) => {
  const message = await Message.findById(sourceFlow.messages[0]);
  var label = undefined;
  if (source_handle == "text_0" || source_handle == "text_1") {
    //this is a text message from the bot immediatly chained to another message
    //you can also embed text inside carousels, suggestions, etc in one message
    //TODO: How are we embedding this information in the message if the source flow has multiple text_0 messages?
    label = " ";
    if (updateMessage) {
    }
  }
  if (source_handle == "default_0" || source_handle == "default_1") {
    //this is a message from the bot immediatly chained to another message, not from a suggestion
    //you can also embed text inside carousels, suggestions, etc in one message
    //TODO: How are we embedding this information in the message if the source flow has multiple default_0 messages?
    label = " ";
    if (updateMessage) {
    }
  }
  if (source_handle == "user_0") {
    //this is a text message from the user. If the tech has a NLP model, it should be used to differentiate between different user messages
    //TODO: how are we embedding training data here in the message?
    //training data should give you the way to differentiate between the different outoging text connections
    label = " ";
    if (updateMessage) {
    }
  }
  if (
    message.rich_message &&
    message.rich_message.suggestions &&
    message.rich_message.suggestions.length > 0
  ) {
    //find the right suggestion. parse the int out of the source_handle
    if (source_handle.indexOf("suggestion_") > -1) {
      const suggestionId = source_handle
        .replace("suggestion_", "")
        .replace("_left", "")
        .replace("_right", "")
        .trim();
      const index = message.rich_message.suggestions.findIndex(
        (s: Suggestion) => s.id === suggestionId
      );
      console.log("index", index, source_handle, message);
      if (message.rich_message.suggestions[index]) {
        label = message.rich_message.suggestions[index].text;
        if (!label) {
          label = " ";
        }
        if (updateMessage) {
          message.rich_message.suggestions[index]["target_flow"] =
            targetFlow._id;
          if (edge) {
            message.rich_message.suggestions[index]["edge_id"] = edge._id;
          }
          message.markModified("rich_message");
          await message.save();
        }
      }
    }
  }
  if (
    message.rich_message &&
    message.rich_message.cards &&
    message.rich_message.cards.length > 0
  ) {
    if (source_handle.indexOf("card_") > -1) {
      const suggestionId = source_handle
        .replace("card_", "")
        .replace("_left", "")
        .replace("_right", "")
        .trim();
      const result = findSuggestionIndex(
        message.rich_message.cards,
        suggestionId
      );
      if (result.cardIndex === -1 || result.suggestionIndex === -1) {
        throw new Error(`Suggestion with ID ${suggestionId} not found`);
      }
      var card_index = result.cardIndex;
      var suggestion_index = result.suggestionIndex as number;
      label =
        message.rich_message.cards[card_index].suggestions[suggestion_index]
          .text;
      if (!label) {
        label = " ";
      }
      if (updateMessage) {
        var new_rich_message = message.rich_message;
        new_rich_message.cards[card_index].suggestions[suggestion_index][
          "target_flow"
        ] = targetFlow._id;
        if (edge) {
          new_rich_message.cards[card_index].suggestions[suggestion_index][
            "edge_id"
          ] = edge._id;
        }
        console.log(
          "new_rich_message",
          JSON.stringify(new_rich_message, null, 2)
        );
        message.rich_message = new_rich_message;
        message.markModified("rich_message");
        await message.save();
      }
    }
  }
  if (!label) {
    throw new Error("No label found for handle " + source_handle);
  }
  return label;
};

const findSuggestionIndex = (cards: CarouselCard[], suggestionId: string) => {
  for (let cardIndex = 0; cardIndex < cards.length; cardIndex++) {
    const suggestionIndex = cards[cardIndex].suggestions?.findIndex(
      (suggestion) => suggestion.id === suggestionId
    );
    if (suggestionIndex !== -1) {
      return { cardIndex, suggestionIndex };
    }
  }
  return { cardIndex: -1, suggestionIndex: -1 }; // Not found
};

const flowNameFromMessage = async (
  message: typeof Message
): Promise<string> => {
  var flowName = undefined;
  if (
    message.rich_message &&
    message.rich_message.cards &&
    message.rich_message.cards.length > 0
  ) {
    flowName = message.rich_message.cards[0].title;
  }
  if (message.text && !flowName) {
    flowName = message.text;
  }
  if (
    message.rich_message &&
    message.rich_message.image &&
    message.rich_message.image["url"] &&
    !flowName
  ) {
    //take only the last 20 characters
    flowName = message.rich_message.image["url"].substring(
      message.rich_message.image["url"].length - 20,
      message.rich_message.image["url"].length
    );
  }
  if (
    message.type == "suggestions" &&
    !flowName &&
    message.rich_message &&
    message.rich_message.suggestions &&
    message.rich_message.suggestions.length > 0
  ) {
    //join all of the suggestions text, then take the first 20 characters
    //TODO: fix the Parameter 'suggestion' implicitly has an 'any' type.ts(7006) error. the object has class Suggestion
    flowName = message.rich_message.suggestions
      .map((suggestion: Suggestion) => suggestion.text)
      .join(" / ")
      .substring(0, 30);
  }
  if (!flowName) {
    flowName = "New flow";
  }
  return flowName;
};

app.delete("/edges/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  var edge;
  try {
    edge = await Edge.findById(req.params.id);
    if (!edge) {
      return res.status(404).send("Edge not found");
    }
    const design = await Design.findById(edge.design);
    if (!design) {
      return res.status(404).send("Design not found");
    }
    design.edges.pull(edge);
    await design.save();
    //check if in the source flow there is a message with a suggestion with this edge id. If so, remove it.
    const sourceFlow = await Flow.findById(edge.source);
    if (sourceFlow) {
      const message = await Message.findById(sourceFlow.messages[0]);
      await updateMessageAfterEdgeDeletionIfNeeded(edge._id, message);
    }

    try {
      await Edge.deleteOne({ _id: edge._id });
      return res.send({});
    } catch (err) {
      console.error(err);
      return res.status(500).send("Internal server error");
    }
  } catch (err) {
    return res.status(400).send("Invalid edge id");
  }
});

const updateMessageAfterEdgeDeletionIfNeeded = async (
  edge_id: string,
  message: typeof Message
) => {
  //loop through the suggestions and check if the edge_id matches. If so, remove it.
  if (
    message.rich_message &&
    message.rich_message.suggestions &&
    message.rich_message.suggestions.length > 0
  ) {
    var suggestion_index = 0;
    for (var suggestion of message.rich_message.suggestions) {
      if (suggestion.edge_id == edge_id) {
        var new_rich_message = message.rich_message;
        //remove the target flow and edge id keys
        delete new_rich_message.suggestions[suggestion_index]["target_flow"];
        delete new_rich_message.suggestions[suggestion_index]["edge_id"];
        message.rich_message = new_rich_message;
        message.markModified("rich_message");
        await message.save();
      }
      suggestion_index++;
    }
  }
  if (
    message.rich_message &&
    message.rich_message.cards &&
    message.rich_message.cards.length > 0
  ) {
    var card_index = 0;
    for (var card of message.rich_message.cards) {
      var suggestion_index = 0;
      for (var suggestion of card.suggestions) {
        if (suggestion.edge_id == edge_id) {
          var new_rich_message = message.rich_message;
          //remove the target flow and edge id keys
          delete new_rich_message.cards[card_index].suggestions[
            suggestion_index
          ]["target_flow"];
          delete new_rich_message.cards[card_index].suggestions[
            suggestion_index
          ]["edge_id"];
          message.rich_message = new_rich_message;
          message.markModified("rich_message");
          await message.save();
        }
        suggestion_index++;
      }
      card_index++;
    }
  }
};

const fromMessageToNodeType = (message: typeof Message): string => {
  switch (message.type) {
    case "text":
      if (message.from_bot) {
        return "text";
      } else {
        return "usernode";
      }
    case "usernode":
      return "usernode";
    case "media":
      return "media";
    case "suggestions":
      return "suggestions";
    case "rich_card":
      return "rich_card";
    case "carousel":
      return "carousel";
    default:
      return "default";
  }
};

//endpoint to upload files to the bucket
app.post("/upload", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  if (!req.files || Object.keys(req.files).length === 0) {
    return res.status(400).send("No files were uploaded.");
  }
  const file = req.files.file;
  let filePath, fileName;
  if (Array.isArray(file)) {
    // If it's an array of files, you can choose to handle multiple file uploads here
    // For simplicity, let's consider only the first file
    fileName = file[0].name;
    filePath = path.join(__dirname, "../public/tmp", fileName);
    await file[0].mv(filePath);
  } else {
    // If it's a single file
    fileName = file.name;
    filePath = path.join(__dirname, "../public/tmp", fileName);
    await file.mv(filePath);
  }
  try {
    const uploader = new Uploader();
    const url = await uploader.upload(filePath);
    const stats = fs.statSync(filePath);
    const size = stats.size;
    const content_type = mime.lookup(filePath);
    const image = new Image({
      url: url,
      size: size,
      user: req.user,
      content_type,
    });
    await image.save();
    fs.unlinkSync(filePath);
    res.send(image);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

app.get("/designs/:id/json", async (req, res) => {
  try {
    const design = await Design.findById(req.params.id);
    const messageGroups = await jsonRenderer.aggregateMessages(design);
    var messages: any = {};
    // console.log("MessageGroups found: "+messageGroups.length);
    // console.log(messageGroups)
    for (var i = 0; i < messageGroups.length; i++) {
      // console.log("Rendering message group with messages "+messageGroups[i].other_parts.length)
      const renderedMessage = await jsonRenderer.renderMessage(
        messageGroups[i]
      );
      if (!renderedMessage) {
        //this is a message that should not be rendered, like a message from the user
        // console.log("Message not rendered")
        continue;
      }
      messages[renderedMessage.id] = renderedMessage.data;
    }
    const jsonReturn = {
      name: design.name,
      messages: messages,
      reset_keyword: "restart",
    };
    res.send(jsonReturn);
  } catch (err: any) {
    console.log(err);
    res.status(500).send(err.toString());
  }
});

const getSourceOnlyFlows = async (designId: string) => {
  const designObjectId = new mongoose.Types.ObjectId(designId);

  // Step 1: Get all source and target IDs for the design
  const sourceIds = await Edge.distinct("source", {
    design: designObjectId,
  });
  const targetIds = await Edge.distinct("target", {
    design: designObjectId,
  });

  // Step 2: Filter sourceIds not present in targetIds
  const sourceOnlyIds = sourceIds.filter(
    (sourceId: string) =>
      !targetIds.find(
        (targetId: string) => targetId.toString() === sourceId.toString()
      )
  );

  // Step 3: Get flows with those IDs
  const flows = await Flow.find({
    _id: { $in: sourceOnlyIds },
    design: designObjectId,
  });
  return flows || [];
};

app.post("/design/:id/update-source-only-flow", async (req, res) => {
  try {
    const designId = req.params.id;
    if (!designId) {
      res.status(400).send("Design ID is required");
    }
    const flows = await getSourceOnlyFlows(designId);
    if (flows && flows.length > 0) {
      const res = await Design.updateOne(
        { _id: designId },
        { $set: { first_flow: flows[0]._id } }
      );
      if (res.modifiedCount === 0) {
        console.log("No changes made to the design");
      }
    }

    res.send({ data: {}, message: "Source-only flow updated successfully" });
  } catch (error) {
    console.error("Error updating source-only flow:", error);
    res.status(500).send("Internal server error");
  }
});

app.get("/design/:id/get-source-only-flows", async (req, res) => {
  try {
    const designId = req.params.id;
    if (!designId) {
      res.status(400).send("Design ID is required");
    }
    const flows = await getSourceOnlyFlows(designId);

    res.send(flows);
  } catch (error) {
    console.error("Error fetching source-only flows:", error);
    res.status(500).send("Internal server error");
  }
});

const videoQueue = new Queue("video recording", process.env.REDIS_URL);
videoQueue.process(async (job: any, done: any) => {
  const design = await Design.findById(job.data.id).lean();
  var videoExport = new VideoExport({ design: design, status: "recording" });
  await videoExport.save();
  try {
    const PuppeteerScreenRecorderConfig = {
      followNewTab: false,
      fps: 20,
      ffmpeg_Path: process.env.FFMPEG_PATH,
      videoFrame: {
        width: 974,
        height: 730,
      },
      videoCrf: 18,
      videoCodec: "libx264",
      videoPreset: "ultrafast",
      videoBitrate: 1000,
      autopad: {
        color: "black",
      },
      aspectRatio: "4:3",
    };
    const browser = await puppeteer.launch({
      args: ["--no-sandbox"],
      executablePath: process.env.CHROMIUM_PATH,
    });
    const outputsFolder = "./outputs";
    const filePath = outputsFolder + "/" + videoExport._id + ".mp4";
    const url =
      process.env.FRONTEND_DOMAIN + "/s/" + job.data.id + "/?autoplay=true";
    // console.log("file path"+ filePath)
    // console.log("url "+url)
    job.progress(10);
    const page = await browser.newPage();
    const recorder = new PuppeteerScreenRecorder(
      page,
      PuppeteerScreenRecorderConfig
    );
    recorder.start(filePath);
    await page.goto(url);
    //estimate the length of the preview based on the number of messages
    const flows = await Flow.find({ design: job.data.id });
    var totalSeconds = flows.length * 3;
    totalSeconds += 5; //for intro and outro
    await page.waitForTimeout(totalSeconds * 1000);
    await recorder.stop();
    await browser.close();
    videoExport.status = "uploading";
    await videoExport.save();
    const uploader = new Uploader();
    const uploadedUrl = await uploader.upload(filePath);
    fs.unlinkSync(filePath);
    // console.log("completed! "+uploadedUrl)
    videoExport.url = uploadedUrl;
    videoExport.status = "completed";
    videoExport.completed_at = new Date();
    await videoExport.save();
    //TODO: send email
    done();
  } catch (e: any) {
    videoExport.status = "error: " + e.toString();
    await videoExport.save();
    done();
  }
});

app.post("/designs/:id/video", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  try {
    videoQueue.add({ id: req.params.id });
    res.send({ id: req.params.id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

app.get("/designs/:id/exports", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).send("Unauthorized");
  }
  try {
    const design = await Design.findById(req.params.id);
    if (!design) {
      return res.status(404).send("Flow not found");
    }
    const exports = await VideoExport.find({ design: design }).lean();
    res.send(exports);
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

// --- Password Reset: Forgot Password Endpoint ---
app.post("/u/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send("Email is required");
  const user = await User.findOne({ username: email });
  if (!user) return res.status(404).send("User not found");

  // Generate 16-char alphanumeric code
  const code = Array.from(
    { length: 16 },
    () => Math.random().toString(36)[2]
  ).join("");
  user.resetPasswordCode = code;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 min
  await user.save();

  // Build reset link
  const resetUrl = `${
    process.env.FRONTEND_DOMAIN || "http://localhost:5173"
  }/reset-password?code=${code}&email=${encodeURIComponent(email)}`;

  // Send email using standard sendMail function
  await sendMail({
    to: email,
    subject: `Password Reset - ${
      process.env.APP_NAME || "MessagingStudio"
    } (${email})`,
    html: resetPasswordTemplate(resetUrl),
  });
  res.status(200).send({ message: "Reset link sent to email" });
});

// --- Password Reset: Reset Password Endpoint ---
app.post("/u/reset-password", async (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password)
    return res.status(400).send("Missing fields");
  const user = await User.findOne({ username: email, resetPasswordCode: code });
  if (
    !user ||
    !user.resetPasswordExpires ||
    user.resetPasswordExpires < new Date()
  ) {
    return res.status(400).send("Invalid or expired code");
  }
  user.setPassword(password, async (err: unknown) => {
    if (err) return res.status(500).send("Could not reset password");
    user.resetPasswordCode = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.status(200).send({ message: "Password reset successful" });
  });
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

initWebSocketServer(server);
