import crypto from "crypto";
import { Design } from "../models/Design";
import { Edge } from "../models/Edge";
import { Flow } from "../models/Flow";
import { Image } from "../models/Image";
import { Message } from "../models/Message";
import { CarouselCard, Suggestion } from "../types";

export type MessageGroup = {
  message: typeof Message;
  other_parts: (typeof Message)[];
};

export class MobucksIdParameters {
  //used as parameter to define a unique, human readable, mobucks id
  public flow: typeof Flow;
  public edge?: typeof Edge;
  public message?: typeof Message;
  public suggestion_text?: string;
  public order_suggestion?: number;

  public constructor(
    flow: typeof Flow,
    edge?: typeof Edge,
    message?: typeof Message,
    suggestion_text?: string,
    order_suggestion?: number
  ) {
    this.flow = flow;
    this.edge = edge;
    this.message = message;
    this.suggestion_text = suggestion_text;
    this.order_suggestion = order_suggestion;
  }
}

export class MobucksIdResponse {
  //used as a response to the createUniqueMobucksId function
  //it defines both the postback data ID and the target ID of this particular MobucksID
  public id: string;
  public postback_id: string;
  public target_id?: string;

  public constructor(id: string, postback_id: string, target_id?: string) {
    this.id = id;
    this.postback_id = postback_id;
    this.target_id = target_id;
  }
}

export class jsonRenderer {
  //TODO: render the message into a json like this:
  //    "here the unique id": {
  // "id": "here the unique id",
  // "is_first": true,
  //       "responses": { < -- these are called suggestions in our message
  // "keyword": {
  //     "keyword_response": {
  //       "choices": {
  //         ":rbm-url:tennis-atlantis-1-register": {
  //           "display_text": "atlantis-register",
  //           "next_message": "tennis-Atlantis-2",
  //           "variables": {}
  //         },
  //         ":rbm-url:tennis-atlantis-1-calendar": {
  //           "display_text": "atlantis-calendar",
  //           "next_message": "tennis-Atlantis-2",
  //           "variables": {}
  //         }

  //       }
  //     }
  //   }
  // },

  static async aggregateMessages(
    design: typeof Design
  ): Promise<MessageGroup[]> {
    // var already_added_messages: string[] = [];
    var result: MessageGroup[] = [];

    function calculateAlreadyAddedMessages(
      messagegroups: MessageGroup[]
    ): string[] {
      var result: string[] = [];
      for (var i = 0; i < messagegroups.length; i++) {
        result.push(messagegroups[i].message._id.toString());
        for (var j = 0; j < messagegroups[i].other_parts.length; j++) {
          result.push(messagegroups[i].other_parts[j]._id.toString());
        }
      }
      return result;
    }
    function calculateAlreadyAddedMessages_otherpartsonly(
      messagegroups: MessageGroup[]
    ): string[] {
      var result: string[] = [];
      for (var i = 0; i < messagegroups.length; i++) {
        // result.push(messagegroups[i].message._id.toString());
        for (var j = 0; j < messagegroups[i].other_parts.length; j++) {
          result.push(messagegroups[i].other_parts[j]._id.toString());
        }
      }
      return result;
    }

    async function addToMessageGroup(
      flow: typeof Flow,
      message: typeof Message,
      message_group: MessageGroup
    ): Promise<MessageGroup> {
      if (
        calculateAlreadyAddedMessages(result).indexOf(message._id.toString()) >
        -1
      ) {
        // console.log("already added!")
        return message_group;
      }

      // already_added_messages.push(message._id.toString());

      // Check if the following message is from the same side.
      const next = await jsonRenderer.nextMessageSameSide(flow, message);
      if (next != undefined) {
        // console.log("next message is on the same side")
        message_group.other_parts.push(next.message);
        // already_added_messages.push(next.message._id.toString())
        message_group = await addToMessageGroup(
          next.flow,
          next.message,
          message_group
        );
      }
      return message_group;
    }

    for (var i = 0; i < design.flows.length; i++) {
      var flow_id = design.flows[i];
      try {
        const flow = await Flow.findById(flow_id);
        for (var j = 0; j < flow.messages.length; j++) {
          if (
            calculateAlreadyAddedMessages(result).indexOf(
              flow.messages[j]._id.toString()
            ) > -1
          ) {
            //TODO: This does not seem to work; even message ids that are already added are added again
            continue;
          } else {
            var message = await Message.findById(flow.messages[j]);
            var message_group: MessageGroup = {
              message: message,
              other_parts: [],
            };

            message_group = await addToMessageGroup(
              flow,
              message,
              message_group
            );

            // add only non-empty message groups to the result
            if (message_group.message != undefined) {
              result.push(message_group);
            }
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    // console.log(calculateAlreadyAddedMessages(result))
    // console.log(result)

    //loop through the message groups and remove the ones with the message already added
    for (var i = 0; i < result.length; i++) {
      if (
        calculateAlreadyAddedMessages_otherpartsonly(result).indexOf(
          result[i].message._id.toString()
        ) > -1
      ) {
        result.splice(i, 1);
      }
    }

    return result;
  }

  static async nextMessageDifferentSide(
    flow: typeof Flow,
    message: typeof Message
  ): Promise<any> {
    var nextMessage = undefined;
    const edges = await Edge.find({ source: flow });
    if (edges && edges.length > 0) {
      if (edges.length == 1 && edges[0].target) {
        const potentialNextFlow = await Flow.findById(edges[0].target);
        if (!potentialNextFlow) {
          return undefined;
        }
        const potentialMessage = await Message.findById(
          potentialNextFlow.messages[0]
        );
        if (potentialMessage.from_bot != message.from_bot) {
          //we have a next message on a different side
          // console.log("found and different side")
          return { flow: potentialNextFlow, message: potentialMessage };
        } else {
          // console.log("found but same side")
          return undefined;
        }
      } else {
        // console.log("found but more than one edge")
        return undefined;
      }
    } else {
      return undefined;
    }
  }

  static async nextMessageSameSide(
    flow: typeof Flow,
    message: typeof Message,
    filterOutSuggestionConnections: boolean = true
  ): Promise<any> {
    var nextMessage = undefined;
    const edges = await Edge.find({ source: flow });
    if (edges && edges.length > 0) {
      if (edges.length == 1 && edges[0].target) {
        if (filterOutSuggestionConnections) {
          if (
            edges[0].sourceHandle.indexOf("suggestion_") > -1 ||
            edges[0].sourceHandle.indexOf("card_") > -1
          ) {
            return undefined;
          }
        }
        const potentialNextFlow = await Flow.findById(edges[0].target);
        if (!potentialNextFlow) {
          console.error("nextMessageSameSide: ERROR NO potentialNextFlow");
          return undefined;
        }
        const potentialMessage = await Message.findById(
          potentialNextFlow.messages[0]
        );
        if (potentialMessage.from_bot == message.from_bot) {
          //we have a next message
          // console.log("Same side!")
          return { flow: potentialNextFlow, message: potentialMessage };
        } else {
          return undefined;
        }
      } else {
        return undefined;
      }
    } else {
      return undefined;
    }
  }

  static async renderMessage(messageGroup: MessageGroup): Promise<any> {
    // console.log(messageGroup)
    if (!messageGroup.message) {
      throw "Error: Message group with undefined message";
    }
    if (messageGroup.message.from_bot == false) {
      return;
    }
    const flow = await Flow.findById(messageGroup.message.flow);
    const design = await Design.findById(flow!.design);
    const is_first = design!.first_flow == flow!._id.toString();
    const mobucks_id = jsonRenderer.createUniqueMobucksId(
      new MobucksIdParameters(flow, null, messageGroup.message)
    );
    var jsonResult: any = {
      id: mobucks_id.id,
      is_first: is_first,
      responses: {
        keyword: {
          keyword_response: {
            choices: {},
          },
        },
      },
      parts: [],
    };
    // console.log(jsonResult)
    const hasSuggestions =
      messageGroup.message.rich_message &&
      messageGroup.message.rich_message.suggestions &&
      messageGroup.message.rich_message.suggestions.length > 0;
    // const edges = await Edge.find({source: flow._id})
    if (hasSuggestions) {
      //match edges with suggestions
      const suggestions = messageGroup.message.rich_message?.suggestions;
      // Looping through the suggestions and appending to the choices object
      for (var i = 0; i < suggestions.length; i++) {
        const suggestion = suggestions[i];
        const res = await jsonRenderer.renderResponse(
          flow,
          messageGroup.message,
          suggestion.text,
          i,
          suggestion["edge_id"]
        );
        jsonResult.responses.keyword.keyword_response.choices[res["key"]] =
          res.response;
      }
    }
    const hasCards =
      messageGroup.message.rich_message &&
      messageGroup.message.rich_message.cards &&
      messageGroup.message.rich_message.cards.length > 0;
    if (hasCards) {
      const cards = messageGroup.message.rich_message?.cards;
      // Looping through the cards and appending to the choices object
      for (var i = 0; i < cards.length; i++) {
        const card = cards[i];
        //loop through the cards suggestions
        if (card.suggestions) {
          for (var j = 0; j < card.suggestions.length; j++) {
            const suggestion = card.suggestions[j];
            //console.log("suggestion card" , i)
            const res = await this.renderResponse(
              flow,
              messageGroup.message,
              suggestion.text,
              i,
              suggestion["edge_id"]
            );
            jsonResult.responses.keyword.keyword_response.choices[res["key"]] =
              res.response;
          }
        }
      }
    }
    //check if the following message is from the user
    //if it is, we need to render a free_text { freetext_response: {next_message: "id", "text_with_variables": "${variable_name}}"}}
    let next;
    if (messageGroup.other_parts.length > 0) {
      const lastMessage =
        messageGroup.other_parts[messageGroup.other_parts.length - 1];
      const flowLastMessage = await Flow.findById(lastMessage.flow);
      next = await jsonRenderer.nextMessageDifferentSide(
        flowLastMessage,
        lastMessage
      );
    } else {
      next = await jsonRenderer.nextMessageDifferentSide(
        flow,
        messageGroup.message
      );
    }

    if (next != undefined) {
      // console.log("next message is on the other side")
      const nextMessage = next.message;
      const nextFlow = next.flow;
      const nextEdges = await Edge.find({ source: nextFlow });
      var nextEdge;
      if (nextEdges.length > 1) {
        // throw new Error("nextMessageDifferentSide: ERROR: next flow has more than one edge")
        console.log(
          "nextMessageDifferentSide: next flow has more than one edge, checking validity"
        );
        //try to figure out if an edge is empty
        var valid_edges = 0;
        for (var i = 0; i < nextEdges.length; i++) {
          const edge = nextEdges[i];
          if (edge.target) {
            nextEdge = edge;
            valid_edges++;
          }
        }
        if (valid_edges > 1) {
          // throw new Error("nextMessageDifferentSide: ERROR: next flow has more than one edge")
          console.warn(
            "nextMessageDifferentSide: WARNING: next flow has more than one valid edge"
          );
        }
      }
      if (nextEdges.length == 1 && !nextEdge) {
        nextEdge = nextEdges[0];
      }
      const nextId = jsonRenderer.createUniqueMobucksId(
        new MobucksIdParameters(nextFlow, nextEdge, nextMessage)
      );
      if (
        !nextMessage.metadata ||
        !nextMessage.metadata["text_with_variables"]
      ) {
        throw new Error(
          "Free text user message (" +
            nextMessage._id +
            ") does not have the correct metadata"
        );
      }
      jsonResult.responses.free_text = {
        freetext_response: {
          next_message: nextId?.target_id ?? "",
          text_with_variables:
            "${" + nextMessage.metadata["text_with_variables"] + "}",
        },
      };
    }

    for (var i = 0; i < messageGroup.other_parts.length; i++) {
      let m = messageGroup.other_parts[i];
      const hasSuggestions =
        m.rich_message &&
        m.rich_message.suggestions &&
        m.rich_message.suggestions.length > 0;
      if (hasSuggestions) {
        const suggestions = m.rich_message?.suggestions;
        for (var i = 0; i < suggestions.length; i++) {
          const suggestion = suggestions[i];
          //console.log(" num suggestions", i)
          const res = await this.renderResponse(
            flow,
            m,
            suggestion.text,
            i,
            suggestion["edge_id"]
          );
          jsonResult.responses.keyword.keyword_response.choices[res["key"]] =
            res.response;
        }
      }
      const hasCards =
        m.rich_message &&
        m.rich_message.cards &&
        m.rich_message.cards.length > 0;
      if (hasCards) {
        const cards = m.rich_message?.cards;
        // Looping through the cards and appending to the choices object
        for (var cardi = 0; cardi < cards.length; cardi++) {
          const card = cards[cardi];
          //loop through the cards suggestions
          for (var j = 0; j < card.suggestions.length; j++) {
            const suggestion = card.suggestions[j];
            //console.log("card.suggestions num", cardi)
            const res = await this.renderResponse(
              flow,
              m,
              suggestion.text,
              cardi,
              suggestion["edge_id"]
            );
            jsonResult.responses.keyword.keyword_response.choices[res["key"]] =
              res.response;
          }
        }
      }
      //check if the following message is from the user
      //if it is, we need to render a free_text { free_text_response: {next_message: "id", "text_with_variables": "${variable_name}}"}}
      // const next = await jsonRenderer.nextMessageDifferentSide(m.flow, m);
      // if (next != undefined) {
      //     const nextMessage = next.message;
      //     const nextFlow = next.flow;
      //     const nextId = jsonRenderer.createUniqueMobucksId(new MobucksIdParameters(nextFlow, null, nextMessage))
      //     if (!nextMessage.metadata || !nextMessage.metadata["text_with_variables"]) {
      //         console.log("nextMessageDifferentSide on loop throwing error")
      //         throw new Error("Free text user message ("+nextMessage._id+") does not have the correct metadata")
      //     }
      //     jsonResult.responses.freetext = {
      //         freetext_response: {
      //             next_message: nextId?.target_id ?? "",
      //             text_with_variables: "${"+nextMessage.metadata["text_with_variables"]+"}"
      //         }
      //     }
      // }
    }

    var parts = [];
    parts.push(await jsonRenderer.renderPart(messageGroup.message, flow));
    //loop through the other parts
    for (var i = 0; i < messageGroup.other_parts.length; i++) {
      parts.push(
        await jsonRenderer.renderPart(messageGroup.other_parts[i], flow)
      );
    }
    jsonResult.parts = parts;

    //VALIDATION logic
    // both keyword and freetext responses are not supported. Throw an error if both are present
    if (
      Object.keys(jsonResult.responses.keyword.keyword_response.choices)
        .length == 0
    ) {
      delete jsonResult.responses.keyword;
    }
    // if (jsonResult.responses.keyword && jsonResult.responses.freetext) {
    //     throw new Error("Keyword and freetext responses are not supported. Message id affected: "+mobucks_id.id)
    // }

    return { data: jsonResult, id: mobucks_id.id };
  }

  static createUniqueMobucksId(params: MobucksIdParameters): MobucksIdResponse {
    // Example word lists
    const adjectives = [
      "adventurous",
      "affable",
      "ambitious",
      "amiable",
      "amicable",
      "amusing",
      "brave,calm",
      "charming",
      "cheerful",
      "compassionate",
      "conscientious",
      "considerate",
      "convivial,daring",
      "delightful",
      "diligent",
      "diplomatic",
      "discreet",
      "dynamic",
      "easygoing,eloquent",
      "empathetic",
      "energetic",
      "enthusiastic",
      "exuberant",
      "fair-minded",
      "faithful,fearless",
      "frank",
      "friendly",
      "funny",
      "generous",
      "gentle",
      "good-natured,gracious",
      "hardworking",
      "helpful",
      "honest",
      "humorous",
      "imaginative",
      "impartial,independent",
      "industrious",
      "innovative",
      "inquisitive",
      "insightful",
      "inspiring",
      "intelligent,jovial",
      "joyful",
      "kind",
      "loving",
      "loyal",
      "meticulous",
      "modest,neat",
      "nice",
      "optimistic",
      "organized",
      "passionate",
      "patient",
      "persistent,philosophical",
      "placid",
      "practical",
      "proactive",
      "quick-witted",
      "quiet",
      "rational,reliable",
      "resourceful",
      "romantic",
      "self-disciplined",
      "sensible",
      "sensitive",
      "serene,sharp",
      "sincere",
      "sociable",
      "spontaneous",
      "steady",
      "sympathetic",
      "thoughtful,tolerant",
      "trustworthy",
      "understanding",
      "upbeat",
      "versatile",
      "vibrant",
      "warmhearted,wise",
      "witty",
      "youthful",
      "zealous",
      "zesty",
      "vibrant",
      "visionary",
    ];
    const fruits = [
      "Aardvark",
      "Albatross",
      "Alligator",
      "Antelope",
      "Armadillo",
      "Axolotl",
      "Baboon",
      "Badger",
      "Barracuda",
      "Bat",
      "Bear",
      "Beaver",
      "Bison",
      "Boar",
      "Buffalo",
      "Butterfly",
      "Camel",
      "Capybara",
      "Caribou",
      "Cassowary",
      "Cat",
      "Caterpillar",
      "Cheetah",
      "Chicken",
      "Chinchilla",
      "Chimpanzee",
      "Chinchilla",
      "Clam",
      "Cobra",
      "Cockroach",
      "Cod",
      "Coyote",
      "Crab",
      "Crane",
      "Crocodile",
      "Crow",
      "Deer",
      "Dingo",
      "Dinosaur",
      "Dog",
      "Dolphin",
      "Donkey",
      "Dove",
      "Dragonfly",
      "Duck",
      "Dugong,",
      "Eagle",
      "Echidna",
      "Eel",
      "Elephant",
      "Elk",
      "Emu",
      "Falcon",
      "Ferret",
      "Finch",
      "Fish",
      "Flamingo",
      "Fly",
      "Fox",
      "Frog",
      "Gazelle",
      "Gerbil",
      "Giraffe",
      "Gnat",
      "Gnu",
      "Goat",
      "Goldfish",
      "Goose",
      "Gorilla",
      "Grasshopper",
      "Guinea pig",
      "Hamster",
      "Hare",
      "Hedgehog",
      "Heron",
      "Hippopotamus",
      "Hornet",
      "Horse",
      "Hummingbird",
      "Hyena",
      "Ibis",
      "Iguana",
      "Impala",
      "Jackal",
      "Jaguar",
      "Jellyfish",
      "Kangaroo",
      "Koala",
      "Komodo dragon",
      "Ladybug",
      "Lemur",
      "Leopard",
      "Lion",
      "Llama",
      "Lobster",
      "Locust",
      "Loris",
      "Louse",
      "Lynx",
      "Mackerel",
      "Mallard",
      "Manatee",
      "Mandrill",
      "Mantis",
      "Meerkat",
      "Mink",
      "Mole",
      "Monkey",
      "Moose",
      "Mosquito",
      "Mouse",
      "Mule",
      "Narwhal",
      "Newt",
      "Nightingale",
      "Octopus",
      "Okapi",
      "Opossum",
      "Ostrich",
      "Otter",
      "Owl",
      "Ox",
      "Oyster",
      "Panda",
      "Panther",
      "Parrot",
      "Peacock",
      "Pelican",
      "Penguin",
      "Pheasant",
      "Pig",
      "Pigeon",
      "Platypus",
      "Polar bear",
      "Porcupine",
      "Porpoise",
      "Prairie dog",
      "Prawn",
      "Praying mantis",
      "Quail",
      "Quetzal",
      "Quokka",
      "Quoll",
      "Rabbit",
      "Raccoon",
      "Rat",
      "Raven",
      "Red panda",
      "Reindeer",
      "Rhinoceros",
      "Robin",
      "Rooster",
      "Salmon",
      "Seahorse",
      "Seal",
      "Shark",
      "Sheep",
      "Shrew",
      "Skunk",
      "Snail",
      "Snake",
      "Sparrow",
      "Spider",
      "Squid",
      "Squirrel",
      "Starfish",
      "Stingray",
      "Stork",
      "Swallow",
      "Swan",
      "Tapir",
      "Tarsier",
      "Termite",
      "Tiger",
      "Toad",
      "Tortoise",
      "Toucan",
      "Trout",
      "Turkey",
      "Turtle",
      "Vulture",
      "Walrus",
      "Wasp",
      "Weasel",
      "Whale",
      "Wolf",
      "Wombat",
      "Woodpecker",
      "Worm",
      "Yak",
      "Zebra",
    ];

    // Hashing function
    function hashUUID(uuid: string): string {
      return crypto.createHash("sha256").update(uuid).digest("hex");
    }

    // Function to generate a readable string from UUID
    function generateReadableID(uuid: string): string {
      const hash = hashUUID(uuid);
      const wordIndex1 = parseInt(hash.substring(0, 5), 16) % adjectives.length;
      const wordIndex2 = parseInt(hash.substring(5, 10), 16) % fruits.length;
      const uniquePart = hash.substring(0, 3); // Use part of the hash for uniqueness

      return `${adjectives[wordIndex1]}-${fruits[
        wordIndex2
      ].toLowerCase()}-${uniquePart}`;
    }

    if (!params.flow) {
      throw new Error(
        "createUniqueMobucksId: MobucksIdParameters: flow is undefined"
      );
    }
    if (params.edge && params.edge.target) {
      return new MobucksIdResponse(
        generateReadableID(params.flow._id.toString()),
        generateReadableID(params.edge._id.toString()),
        generateReadableID(params.edge.target.toString())
      );
    }
    if (params.edge && !params.edge.target) {
      if (!params.message || !params.suggestion_text) {
        return new MobucksIdResponse(
          generateReadableID(params.flow._id.toString()),
          generateReadableID(params.edge._id.toString())
        );
      } else {
        return new MobucksIdResponse(
          generateReadableID(params.flow._id.toString()),
          `f-${generateReadableID(
            params.message._id.toString()
          )}-${params.suggestion_text.replace(" ", "").toLowerCase()}`,
          ""
        );
      }
    }
    if (!params.edge && params.message && params.suggestion_text) {
      const unique_cards =
        params.suggestion_text + "-" + params.order_suggestion;
      //this is the case of a message with a suggestion that does not have a target flow. Let's use the suggestion text to gen an id
      return new MobucksIdResponse(
        generateReadableID(params.flow._id.toString()),
        `f-${generateReadableID(params.message._id.toString())}-${unique_cards
          .replace(" ", "")
          .toLowerCase()}`,
        ""
      );
    }
    if (!params.edge && params.message && !params.suggestion_text) {
      return new MobucksIdResponse(
        generateReadableID(params.flow._id.toString()),
        `f-${generateReadableID(params.message._id.toString())}`,
        ""
      );
    }
    if (!params.edge && !params.message) {
      //this case is used in the responses section of the json, where the ID should be '' if there is no next connection
      //if you want to render the fixed ID for actions that do not have a target flow, add the message also in the renderResponse function
      throw new Error(
        "createUniqueMobucksId: MobucksIdParameters: edge and message are undefined"
      );
      // return new MobucksIdResponse(params.flow._id, `fixed-${params.flow._id.toString()}`, "");
    }
    throw new Error(
      "createUniqueMobucksId: MobucksIdParameters: Case not handled"
    );
  }

  static async renderResponse(
    flow: typeof Flow,
    message: typeof Message,
    text: string,
    order_suggestion: number,
    edge_id?: string
  ): Promise<any> {
    const edge = await Edge.findById(edge_id);
    const key = jsonRenderer.createUniqueMobucksId(
      new MobucksIdParameters(flow, edge, message, text, order_suggestion)
    );
    const final = {
      display_text: text,
      next_message: key!.target_id ?? "",
      variables: {},
    };
    return { key: ":rbm-url:" + key!.postback_id, response: final };
  }

  static async renderSuggestion(
    suggestion: Suggestion,
    order_id: number,
    message: typeof Message
  ): Promise<any> {
    var key;
    const edge = await Edge.findById(suggestion.edge_id);
    key = jsonRenderer.createUniqueMobucksId(
      new MobucksIdParameters(
        message.flow,
        edge,
        message,
        suggestion.text,
        order_id
      )
    );
    // if (suggestion.payload && !suggestion.target_flow) {
    //     key = suggestion.payload
    // }
    var final;
    if (!suggestion.type || suggestion.type === "default") {
      final = {
        reply: {
          displayText: suggestion.text,
          postback: {
            data: ":rbm-url:" + key!.postback_id,
          },
        },
      };
    } else {
      switch (suggestion.type) {
        case "calendarAction": {
          if (
            !suggestion.type_meta!["startTime"] ||
            !suggestion.type_meta!["endTime"]
          ) {
            throw new Error(
              "suggestion with calendarAction has not the correct meta"
            );
          }
          final = {
            action: {
              calendarAction: {
                createCalendarEvent: {
                  startTime: suggestion.type_meta!["startTime"],
                  endTime: suggestion.type_meta!["endTime"],
                  title: suggestion.type_meta!["title"] || "",
                  description: suggestion.type_meta!["description"] || "",
                },
              },
              displayText: suggestion.type_meta!["title"] || "",
              //   "postback": {
              //     "data": ":rbm-url:addToCalendar"+uuid
              //   }
            },
          } as any;
          if (key) {
            final["action"]["postback"] = {
              data: ":rbm-url:" + key.postback_id,
            };
          }
          break;
        }
        case "urlAction": {
          if (!suggestion.type_meta!["url"]) {
            // console.log(suggestion.type_meta)
            throw new Error("suggestion urlAction has not the correct meta");
          }
          final = {
            action: {
              urlAction: {
                openUrl: {
                  url: suggestion.type_meta!["url"],
                  application: suggestion.type_meta!["application"] || "",
                  webviewViewMode:
                    suggestion.type_meta!["webviewViewMode"] || "",
                  description: suggestion.type_meta!["description"] || "",
                },
              },
              displayText: suggestion.text,
            },
          } as any;
          if (suggestion.type_meta!["application"]) {
            final["action"]["urlAction"]["openUrl"]["application"] =
              suggestion.type_meta!["application"];
          }
          if (key) {
            final["action"]["postback"] = {
              data: ":rbm-url:" + key.postback_id,
            };
          }
          break;
        }
        case "dialerAction": {
          if (!suggestion.type_meta!["phoneNumber"]) {
            throw new Error("suggestion phoneNumber has not the correct meta");
          }
          final = {
            action: {
              dialerAction: {
                dialPhoneNumber: {
                  phoneNumber: suggestion.type_meta!["phoneNumber"],
                },
              },
              displayText: suggestion.text,
            },
          } as any;
          if (key) {
            final["action"]["postback"] = {
              data: ":rbm-url:" + key.postback_id,
            };
          }
          break;
        }
        case "mapAction": {
          if (
            !suggestion.type_meta!["latitude"] ||
            !suggestion.type_meta!["longitude"]
          ) {
            throw new Error("message mapAction has not the correct meta");
          }
          final = {
            action: {
              mapAction: {
                showLocation: {
                  location: {
                    latitude: suggestion.type_meta!["latitude"],
                    longitude: suggestion.type_meta!["longitude"],
                    label: suggestion.type_meta!["label"] || "",
                  },
                },
              },
              displayText: suggestion.text,
            },
          } as any;
          if (key) {
            final["action"]["postback"] = {
              data: ":rbm-url:" + key.postback_id,
            };
          }
          break;
        }
        default: {
          throw new Error("unsupported type");
        }
      }
    }
    return final;
  }

  static async renderPart(
    message: typeof Message,
    flow: typeof Flow
  ): Promise<any> {
    const hasSuggestions =
      message.rich_message &&
      message.rich_message.suggestions &&
      message.rich_message.suggestions.length > 0;
    var part: any = {};
    // console.log(message)
    if (!hasSuggestions && message.text && message.text != "") {
      part = {
        RCSMessage: {
          trafficType: "advertisement",
          textMessage: message.text,
        },
        messageContact: {
          userContact: "_",
        },
      };
    }
    if (message.type == "media" && message.rich_message.image) {
      part = {
        RCSMessage: {
          trafficType: "advertisement",
        },
        mediaMessage: {
          message: {
            media: jsonRenderer.mediaFromImage(message.rich_message.image),
          },
        },
        messageContact: {
          userContact: "_",
        },
      };
      if (hasSuggestions) {
        var jsonsuggestions: any = [];
        //loop through the suggestions and render them with a fixed structrue
        for (var i = 0; i < message.rich_message.suggestions.length; i++) {
          jsonsuggestions.push(
            await jsonRenderer.renderSuggestion(
              message.rich_message.suggestions[i],
              i,
              message
            )
          );
        }
        part["RCSMessage"]["suggestedChipList"] = {
          suggestions: jsonsuggestions,
        };
      }
    }
    if (hasSuggestions && message.text && message.text != "") {
      var jsonsuggestions: any = [];
      //loop through the suggestions and render them with a fixed structrue
      for (var i = 0; i < message.rich_message.suggestions.length; i++) {
        jsonsuggestions.push(
          await jsonRenderer.renderSuggestion(
            message.rich_message.suggestions[i],
            i,
            message
          )
        );
      }

      part = {
        RCSMessage: {
          trafficType: "advertisement",
          textMessage: message.text,
          suggestedChipList: {
            suggestions: jsonsuggestions,
          },
        },
        messageContact: {
          userContact: "_",
        },
      };
    }
    if (hasSuggestions && message.type == "suggestions") {
      var jsonsuggestions: any = [];
      //loop through the suggestions and redner them with a fixed structrue
      for (var i = 0; i < message.rich_message.suggestions.length; i++) {
        jsonsuggestions.push(
          await jsonRenderer.renderSuggestion(
            message.rich_message.suggestions[i],
            i,
            message
          )
        );
      }

      part = {
        RCSMessage: {
          trafficType: "advertisement",
          textMessage: message.text,
          suggestedChipList: {
            suggestions: jsonsuggestions,
          },
        },
        messageContact: {
          userContact: "_",
        },
      };
    }
    if (
      message.type == "rich_card" &&
      message.rich_message &&
      message.rich_message.cards &&
      message.rich_message.cards.length == 1
    ) {
      const card = message.rich_message.cards[0] as any as CarouselCard;
      part = {
        RCSMessage: {
          trafficType: "advertisement",
          richcardMessage: {
            message: {
              generalPurposeCard: {
                layout: {
                  cardOrientation: card.orientation ?? "VERTICAL",
                  cardWidth: card.width,
                },
                content: {},
              },
            },
          },
        },
        messageContact: {
          userContact: "_",
        },
      };
      //add the other components of the rich card
      if (card.image) {
        part["RCSMessage"]["richcardMessage"]["message"]["generalPurposeCard"][
          "content"
        ]["media"] = jsonRenderer.mediaFromImage(card.image, card);
      }
      if (card.title) {
        part["RCSMessage"]["richcardMessage"]["message"]["generalPurposeCard"][
          "content"
        ]["title"] = card.title;
      } else {
        part["RCSMessage"]["richcardMessage"]["message"]["generalPurposeCard"][
          "content"
        ]["title"] = "";
      }
      if (card.description) {
        part["RCSMessage"]["richcardMessage"]["message"]["generalPurposeCard"][
          "content"
        ]["description"] = card.description;
      } else {
        part["RCSMessage"]["richcardMessage"]["message"]["generalPurposeCard"][
          "content"
        ]["description"] = "";
      }
      if (card.suggestions) {
        var jsonsuggestions: any = [];
        //loop through the suggestions and redner them with a fixed structrue
        for (var i = 0; i < card.suggestions.length; i++) {
          jsonsuggestions.push(
            await jsonRenderer.renderSuggestion(card.suggestions[i], i, message)
          );
        }
        part["RCSMessage"]["richcardMessage"]["message"]["generalPurposeCard"][
          "content"
        ]["suggestions"] = jsonsuggestions;
      }
      if (hasSuggestions) {
        var jsonsuggestions: any = [];
        //loop through the suggestions and render them with a fixed structrue
        for (var i = 0; i < message.rich_message.suggestions.length; i++) {
          jsonsuggestions.push(
            await jsonRenderer.renderSuggestion(
              message.rich_message.suggestions[i],
              i,
              message
            )
          );
        }
        part["RCSMessage"]["suggestedChipList"] = {
          suggestions: jsonsuggestions,
        };
      }
    }
    if (
      message.type == "carousel" &&
      message.rich_message &&
      message.rich_message.cards &&
      message.rich_message.cards.length > 0
    ) {
      part = {
        RCSMessage: {
          trafficType: "advertisement",
          richcardMessage: {
            message: {
              generalPurposeCardCarousel: {
                layout: {
                  cardWidth: message.rich_message.cards[0].width,
                  cardOrientation:
                    message.rich_message.cards[0].orientation ?? "VERTICAL",
                },
                content: [],
              },
            },
          },
        },
        messageContact: {
          userContact: "_",
        },
      };
      //add the cards
      for (var i = 0; i < message.rich_message.cards.length; i++) {
        const card = message.rich_message.cards[i];
        var card_obj: any = {
          media: jsonRenderer.mediaFromImage(card.image, card),
          suggestions: [],
        };
        if (card.title) {
          card_obj["title"] = card.title;
        } else {
          card_obj["title"] = "";
        }
        if (card.description) {
          card_obj["description"] = card.description;
        } else {
          card_obj["description"] = "";
        }
        for (
          var y = 0;
          y < message.rich_message.cards[i].suggestions.length;
          y++
        ) {
          const suggestion = message.rich_message.cards[i].suggestions[y];
          card_obj.suggestions.push(
            await jsonRenderer.renderSuggestion(suggestion, i, message)
          );
        }
        part["RCSMessage"]["richcardMessage"]["message"][
          "generalPurposeCardCarousel"
        ]["content"].push(card_obj);
      }
      if (hasSuggestions) {
        var jsonsuggestions: any = [];
        //loop through the suggestions and render them with a fixed structrue
        for (var i = 0; i < message.rich_message.suggestions.length; i++) {
          jsonsuggestions.push(
            await jsonRenderer.renderSuggestion(
              message.rich_message.suggestions[i],
              i,
              message
            )
          );
        }
        part["RCSMessage"]["suggestedChipList"] = {
          suggestions: jsonsuggestions,
        };
      }
    }
    return part;
  }

  static mediaFromImage(image: typeof Image, card?: any): any {
    // "thumbnailUrl": message.rich_card.thumbnail.url,
    // "thumbnailContentType": message.rich_card.thumbnail.content_type,
    // "thumbnailFileSize": message.rich_card.thumbnail.content_type,
    if (!image) {
      return {};
    }
    var media_obj = {
      mediaUrl: image.url,
      mediaContentType: image.content_type,
      mediaFileSize: image.size,
    } as any;
    if (image.content_type.indexOf("video") > -1 && card.thumbnail) {
      media_obj["thumbnailUrl"] = card.thumbnail.url;
      media_obj["thumbnailContentType"] = card.thumbnail.content_type;
      media_obj["thumbnailFileSize"] = card.thumbnail.size;
    }
    if (card) {
      media_obj["height"] = card.height;
    }
    if (!card) {
      media_obj["height"] = "MEDIUM_HEIGHT";
    }
    return media_obj;
  }
}
