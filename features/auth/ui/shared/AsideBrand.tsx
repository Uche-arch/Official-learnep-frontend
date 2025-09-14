import Image from "next/image";
import lightShow from '@/public/assets/media/auth/agency.png';
import darkShow from '@/public/assets/media/auth/agency-dark.png';

export default function AsideBrand() {
  return (
    <div className="d-flex flex-lg-row-fluid">
      <div className="d-flex flex-column flex-center pb-0 pb-lg-10 p-10 w-100">
        
        <Image
          src={lightShow}
          alt="light brand image"
          width="320"
          height="210"
          className="img-fluid theme-light-show"
        />
        
        <Image
          src={darkShow}
          alt="light brand image"
          width="320"
          height="210"
          className="img-fluid theme-dark-show"
        />
        
        <h1 className="text-gray-800 fs-2qx fw-bold text-center mb-7">Fast, Efficient and Productive</h1>
        <div className="text-gray-600 fs-base text-center fw-semibold">In this kind of post,
          <a href="#" className="opacity-75-hover text-primary me-1">&nbsp;the blogger&nbsp;</a>introduces a
          person they’ve interviewed
          <br/>and provides some background information about
          <a href="#" className="opacity-75-hover text-primary me-1">&nbsp;the interviewee&nbsp;</a>and their
          <br/>work following this is a transcript of the interview.
        </div>
      </div>
    </div>
  );
};
