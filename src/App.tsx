import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { OpsDashboard } from "./pages/OpsDashboard"

function App() {
  return (
      <TooltipProvider>
        <OpsDashboard />
        <Toaster />
      </TooltipProvider>
  )
}

export default App