import { Label } from '@/components/ui/label';
import { Link } from 'react-router-dom';
const Footer = () => {
  return (
    <footer className="py-3 sm:py-5 border-t border-slate-200 mt-4">
      {/* <CustomLine /> */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 w-full row-gap-2 sm:gap-4">
        <Label className="text-black text-sm font-medium font-['Inter'] leading-[14px] w-full md:w-auto break-all">
          <div className="h-[38px] flex flex-col justify-start items-start gap-1">
            <Link
              to="http://messagingstudio.com/"
              className="text-black underline text-sm font-medium font-['Inter'] leading-[14px]"
            >
              MessagingStudio
            </Link>
            <div>
              <Link
                to="https://out-there-media.com/"
                className="text-slate-700 text-sm font-normal font-['Inter'] underline leading-tight"
              >
                OutThereMedia
              </Link>
              <span className="text-slate-700 text-sm font-normal font-['Inter'] leading-tight">
                {' '}
                RCS software for bot campaigning.
              </span>
            </div>
          </div>
        </Label>
        <Label className="text-black text-sm w-full md:w-auto mt-3 sm:mt-0">
          <div className="h-5 flex justify-start items-start gap-4">
            <Link
              to="mailto:messagingstudio@out-there-media.com"
              className="text-black text-sm font-normal font-['Inter'] leading-tight underline"
            >
              Support
            </Link>
            <div className="w-5 h-[0px] origin-top-left rotate-90 border border-slate-200"></div>
            <Link
              to="https://outtheremedia.notion.site/MessagingStudio-Docs-1d150d5b3aa180ffb8d3f013694b6e5a?pvs=4"
              className="text-black text-sm font-normal font-['Inter'] leading-tight underline"
            >
              Docs
            </Link>
            <div className="w-5 h-[0px] origin-top-left rotate-90 border border-slate-200"></div>
            <Link
              to="https://outtheremedia.notion.site/MesssagingStudio-FAQ-1d150d5b3aa180db8569e1e76323a408?pvs=4"
              className="text-black text-sm font-normal font-['Inter'] leading-tight underline"
            >
              FAQ
            </Link>
          </div>
        </Label>
      </div>
    </footer>
  );
};
export default Footer;
