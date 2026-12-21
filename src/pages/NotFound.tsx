import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import PrivateVoteCountPage from "./PrivateVoteCountPage";

const NotFound = () => {
  const location = useLocation();
  const pathname = location.pathname;

  const isPanacheDorPrivateCount =
    pathname.includes("/panache-expo/panache-dor/nominees/") &&
    pathname.endsWith("/vote-count");

  const isPanache360PrivateCount =
    pathname.includes("/panache-expo/panache-360/nominees/") &&
    pathname.endsWith("/vote-count");

  useEffect(() => {
    if (!isPanacheDorPrivateCount && !isPanache360PrivateCount) {
      console.error(
        "404 Error: User attempted to access non-existent route:",
        pathname,
      );
    }
  }, [isPanacheDorPrivateCount, isPanache360PrivateCount, pathname]);

  if (isPanacheDorPrivateCount) {
    return (
      <PrivateVoteCountPage
        title="Panache D’or"
        label="nominee"
        backTo="/panache-expo/panache-dor"
        source="panache-dor"
        rpcName="public_verify_panache_dor_contestant_password"
      />
    );
  }

  if (isPanache360PrivateCount) {
    return (
      <PrivateVoteCountPage
        title="Panache 360"
        label="contestant"
        backTo="/panache-expo/panache-360"
        source="panache-360"
        rpcName="public_verify_panache_360_contestant_password"
      />
    );
  }

  return (
    <main className="programme-hero min-h-screen">
      <div>
        <h1 className="review-title">
          We can’t find <em>that page.</em>
        </h1>
        <p className="programme-copy">
          The link may be incomplete or the page may have moved. (404)
        </p>
        <Link to="/" className="programme-cta">
          Go to the CIYES app homepage
        </Link>
      </div>
      <div>
        <Link className="programme-row" to="/cyes">
          CIYES Summit 2027
        </Link>
        <Link className="programme-row" to="/panache-expo">
          Panache Expo
        </Link>
        <Link className="programme-row" to="/cyes/contact">
          Ticket support
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
