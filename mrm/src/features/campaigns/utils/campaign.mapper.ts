// export function mapCampaignFromAPI(api: CampaignAPI): CampaignUI {
//   return {
//     agent: {
//       agentId: api.agentId,
//       type: 'select',
//     },
//     audience: {
//       type: 'previous',
//       previous: api.audienceId,
//     },
//     title: api.title,
//     description: api.description,
//     countries: api.countries,
//     schedule: {
//       startDate: api.start_date,
//       endDate: api.end_date,
//       startTime: api.start_time,
//       endTime: api.end_time,
//     },
//     design: api.design,
//     maxBudget: api.max_budget,
//     termsAccepted: true,
//     status: api.status,
//   };
// }

// export function mapCampaignToAPI(ui: CampaignUI, existingId?: string): Partial<CampaignAPI> {
//   return {
//     ...(existingId ? { _id: existingId } : {}),
//     agentId: ui.agent.agentId,
//     audienceId:
//       ui.audience.type === 'previous'
//         ? ui.audience.previous!
//         : '', // You may handle 'file' or 'manual' uploads separately
//     title: ui.title,
//     description: ui.description,
//     countries: ui.countries,
//     start_date: ui.schedule.startDate,
//     end_date: ui.schedule.endDate,
//     start_time: ui.schedule.startTime,
//     end_time: ui.schedule.endTime,
//     max_budget: ui.maxBudget,
//     status: ui.status ?? 'draft',
//     design: ui.design,
//   };
// }
