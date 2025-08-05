import CreateCampaign from '@/features/campaigns/pages/CreateCampaign';
import EditCampaign from '@/features/campaigns/pages/EditCampaign';

const CampaignRoutes = [
  {
    path: 'create',
    element: <CreateCampaign />,
  },
  {
    path: 'edit/:id',
    element: <EditCampaign />,
  },
];

export default CampaignRoutes;
