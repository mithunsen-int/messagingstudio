import { z } from 'zod';

export const CampaignAgentSchema = z.object({
  agentId: z.string().min(1, 'Agent ID is required'),
  type: z.enum(['input', 'select']),
});

export const CampaignAudienceSchema = z.object({
  type: z.enum(['file', 'manual', 'previous']),
  _id: z.string().optional(),
  file: z.instanceof(File).optional(),
  manual: z.array(z.string()).optional(),
  previous: z.string().optional(),
}).superRefine((audience, ctx) => {
  switch (audience.type) {
    case 'file':
      if (!audience.file) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'File is required when audience type is file',
          path: ['file'],
        });
      }
      break;
    case 'manual':
      if (!audience.manual || audience.manual.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one entry is required for manual audience',
          path: ['manual'],
        });
      }
      break;
    case 'previous':
      if (!audience.previous) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Previous audience ID is required',
          path: ['previous'],
        });
      }
      break;
  }
});

export const CampaignScheduleSchema = z.object({
  startDate: z.string().min(10, 'Start date is required'),
  endDate: z.string().min(10, 'End date is required'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid start time'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid end time'),
});

export const CampaignUISchema = z.object({
  agent: CampaignAgentSchema,
  audience: CampaignAudienceSchema,
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  countries: z.array(z.string()).min(1, 'Select at least one country'),
  schedule: CampaignScheduleSchema,
  design: z.string().optional(),
  maxBudget: z.number().min(1, 'Max budget must be greater than 0'),
  termsAccepted: z.literal(true), // must be accepted
  status: z.enum(['draft', 'scheduled', 'active', 'completed', 'cancelled']).optional(),
});
