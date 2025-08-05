const sendCampaign = async (campaignId: string) => {
  if (!process.env.CAPABILITY_SERVER_URL) {
    throw new Error(
      "CAPABILITY_SERVER_URL is not set in environment variables."
    );
  }

  const url = `${process.env.CAPABILITY_SERVER_URL}/task`;
  const payload = { campaignId };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Failed to send campaign: ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error sending campaign:", error);
    throw error;
  }
};

const deleteTasks = async (task: string[]) => {
  if (!process.env.CAPABILITY_SERVER_URL) {
    throw new Error(
      "CAPABILITY_SERVER_URL is not set in environment variables."
    );
  }
  const url = `${process.env.CAPABILITY_SERVER_URL}/deleteTasks`;
  const payload = { taskNames: task };
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Failed to cancel campaign: ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error cancelling campaign:", error);
    throw error;
  }
};

const testRCSParseCampaign = async (
  name: string,
  client_id: string,
  designId: string,
  env: string
) => {
  const url = `https://rcs.mbks.io/services/rmStudioParse?name=${name}&client_id=${client_id}&conversation_id=${designId}&env=${env}`;
  const headers = {
    accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
  };
  const res = await fetch(url, { headers });
  const data = await res.json();

  if (!res.ok || data.code !== 100) {
    throw new Error(data.message || "Failed to parse campaign");
  }

  const mobucksId = parseInt(data.message.match(/MobucksID: (\d+)/)?.[1]);
  if (!mobucksId) {
    throw new Error("MobucksID not found in response");
  }

  return mobucksId;
};

const sendRCSTestMessage = async (
  msisdn: string,
  assetId: number,
  agentId: string,
  serviceId: number
) => {
  const url = `https://dm.mbks.io/sendTestRmStudio`;
  const headers = {
    accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
  };
  const payload = {
    serviceId,
    msisdn,
    assetId,
    agentId,
  };
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    const errors: string[] = [];

    try {
      // Attempt to parse entire text as JSON
      const parsed = JSON.parse(text);
      if (parsed.error?.description) {
        errors.push(parsed.error.description);
      } else {
        errors.push("Unknown error");
      }
    } catch (e) {
      // If the input contains concatenated JSONs, extract each error block
      const matches = text.match(/({\s*"error"\s*:\s*{[^}]+}\s*})/g);
      if (matches) {
        for (const match of matches) {
          try {
            const parsed = JSON.parse(match);
            if (parsed.error?.description) {
              errors.push(parsed.error.description);
            }
          } catch (parseErr) {
            console.warn("Skipping malformed error chunk:", parseErr);
          }
        }
      } else {
        errors.push("Failed to parse error response");
      }
    }

    return {
      success: false,
      errors,
    };
  }

  return { success: true };
};

export { deleteTasks, sendCampaign, sendRCSTestMessage, testRCSParseCampaign };
