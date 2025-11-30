import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import { BrowserRouter } from "react-router";
import { QueryProvider } from "./features/query/provider";
import { RoutesProvider } from "./features/routes/routes";

dayjs.extend(localizedFormat);
dayjs.extend(relativeTime);

export default function App() {
  return (
    <BrowserRouter>
      <QueryProvider>
        <RoutesProvider />
      </QueryProvider>
    </BrowserRouter>
  );
}
