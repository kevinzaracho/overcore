import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import { BrowserRouter } from "react-router";
import { QueryProvider } from "@providers/query/provider";
import { RoutesProvider } from "@/router/routes";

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
