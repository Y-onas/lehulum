import { Navigate, useLocation } from 'react-router';

export default function DonateCheckoutRedirect() {
  const location = useLocation();
  return <Navigate to={`/donate${location.search}`} replace />;
}
