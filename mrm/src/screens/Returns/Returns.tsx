import './Returns.scss';
export default function Returns() {
    return (
        <div className="returns-page">
            <div className="container d-inline-block mb-[20px]">
                <h3>Out There Media Holding GmbH Returns Policy</h3>
                <p>Last updated: April 9, 2025</p>
                <p>We understand that there may come a time to return a purchase and we aim to make the returns process as simple as possible.</p>
                <p>If you’re looking to return or exchange your order, we offer returns within 14 days of purchase. You can return your product for a
                    refund to the original payment method.</p>
                <p>Please note: All returned items must be in new and unused condition, with the original tags and labels attached.</p>
                <h3>Return Process</h3>
                <p>To return an item, email us at messagingstudio@out-there-media.com with your Order Number and return reason and our support team will
                    be happy to assist you with the next steps.</p>
                <p>Return shipping charges will be paid for by us.</p>

                <h4>Refunds</h4>
                <p>After receiving your item/s and inspecting the condition, we will process your refund or exchange. Please allow at least 30 days from
                    the receipt of your item/s for your return to be processed.</p>
                <h4>Questions</h4>
                <p>For questions relating to our returns policy, please contact us at messagingstudio@out-there-media.com</p>
            </div>
        </div>
    );
};
export async function loader({params}: { params: any }) {
return true;
}
