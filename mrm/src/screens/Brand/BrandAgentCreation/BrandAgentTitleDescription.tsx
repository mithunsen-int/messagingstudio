import { Link } from 'react-router-dom';

export const BrandTitile = 'RBM Brand Creation';
export const BrandDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
    All agents created via this flow are managed via Out There Media. If you would like to manage
    your own Agents, please go to the{' '}
    <Link
      to={'#'}
      className="text-sm font-normal leading-5 text-neutral-400 underline font-['Inter']"
    >
      RBM console
    </Link>{' '}
    to create one.
  </div>
);

export const AgentTitile = 'RBM Agent Setup';
export const AgentDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
    Configure your agent’s core details, messaging use case, and compliance information.
  </div>
);

export const AgentVisualTtile = 'RBM Agent Visuals';
export const AgentVisualDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
    Customize your agent’s appearance with logos, colors, and images to lock in a look & feel you
    desire.
  </div>
);

export const TestDeviceTitle = 'RBM Test Devices';
export const TestDeviceDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
    Add test devices to preview and validate your agent before launch, so you can see your campaign
    in action.
  </div>
);

export const ReviewTitle = 'Review';
export const ReviewDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
    Check all your details and settings before submitting your RBM agent for approval, we will
    double check everything as well.
  </div>
);
