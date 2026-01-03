"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Wrench, Zap, Tv, Phone, Fuel, CarFront, Droplet, Plus, Edit, Bell } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { saveToStorage, loadFromStorage, getUgandaTime, formatUgandaDate } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "@/components/ui/textarea"

interface UtilityData {
  electricityUnits: { units: string; lastChecked: string } | null
  tvSubscription: { provider: string; status: string; expiryDate?: string } | null
  airtimeLog: { date: string; amount: string; provider: string }[]
  carFuel: { level: string; lastChecked: string } | null
  carMaintenance: { lastCleaned: string; lastMoved: string; notes: string }
  waterSupply: { status: string; lastChecked: string; notes: string }
  lastElectricityReminder: string
}

export function UtilitiesPage() {
  const [data, setData] = useState<UtilityData>({
    electricityUnits: null,
    tvSubscription: null,
    airtimeLog: [],
    carFuel: null,
    carMaintenance: { lastCleaned: "", lastMoved: "", notes: "" },
    waterSupply: { status: "Good", lastChecked: "", notes: "" },
    lastElectricityReminder: "",
  })
  const [openDialog, setOpenDialog] = useState<string | null>(null)
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    setData(
      loadFromStorage("utilities-data", {
        electricityUnits: null,
        tvSubscription: null,
        airtimeLog: [],
        carFuel: null,
        carMaintenance: { lastCleaned: "", lastMoved: "", notes: "" },
        waterSupply: { status: "Good", lastChecked: "", notes: "" },
        lastElectricityReminder: "",
      }),
    )
  }, [])

  // Weekly electricity reminder
  useEffect(() => {
    const now = getUgandaTime()
    const currentWeek = `${now.getFullYear()}-W${Math.ceil(now.getDate() / 7)}`

    if (data.lastElectricityReminder !== currentWeek) {
      toast({
        title: "Weekly Reminder",
        description: "Time to check electricity units",
      })
      const updated = { ...data, lastElectricityReminder: currentWeek }
      setData(updated)
      saveToStorage("utilities-data", updated)
    }
  }, [data, toast])

  const saveData = (updates: Partial<UtilityData>) => {
    const updated = { ...data, ...updates }
    setData(updated)
    saveToStorage("utilities-data", updated)
  }

  return (
    <div className="min-h-screen">
      <PageHeader
        icon={Wrench}
        title="Utilities & Home Functioning"
        description="Track utilities and home maintenance"
      />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {/* Electricity Units */}
        <SectionCard title="Electricity Units" description="Weekly reminder to check units">
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-2 bg-primary/10 rounded-lg text-sm">
              <Bell className="w-4 h-4 text-primary" />
              <span className="text-primary">Weekly reminder active</span>
            </div>

            {data.electricityUnits ? (
              <div className="p-3 bg-muted/50 rounded-lg border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary" />
                    <span className="font-bold text-lg">{data.electricityUnits.units} units</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpenDialog("electricity")}
                    className="text-primary"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Last checked: {formatUgandaDate(new Date(data.electricityUnits.lastChecked))}
                </p>
              </div>
            ) : (
              <Button onClick={() => setOpenDialog("electricity")} variant="outline" className="w-full bg-transparent">
                <Plus className="w-4 h-4 mr-2" />
                Log Electricity Units
              </Button>
            )}
          </div>
        </SectionCard>

        {/* TV Subscription */}
        <SectionCard title="TV Subscription" description="Track DSTV/GOTV/Startimes subscription">
          <div className="space-y-3">
            {data.tvSubscription ? (
              <div className="p-3 bg-muted/50 rounded-lg border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Tv className="w-5 h-5 text-secondary" />
                    <div>
                      <p className="font-semibold">{data.tvSubscription.provider}</p>
                      <Badge variant={data.tvSubscription.status === "Active" ? "default" : "secondary"}>
                        {data.tvSubscription.status}
                      </Badge>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setOpenDialog("tv")} className="text-primary">
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
                {data.tvSubscription.expiryDate && (
                  <p className="text-xs text-muted-foreground">
                    Expires: {formatUgandaDate(new Date(data.tvSubscription.expiryDate))}
                  </p>
                )}
              </div>
            ) : (
              <Button onClick={() => setOpenDialog("tv")} variant="outline" className="w-full bg-transparent">
                <Plus className="w-4 h-4 mr-2" />
                Add TV Subscription
              </Button>
            )}
          </div>
        </SectionCard>

        {/* Airtime Tracking */}
        <SectionCard title="Airtime Tracking" description="Log when airtime is loaded">
          <div className="space-y-3">
            {data.airtimeLog.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {data.airtimeLog
                  .slice()
                  .reverse()
                  .map((log, idx) => (
                    <div key={idx} className="p-2 bg-muted/50 rounded-lg border border-border/50 text-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-accent" />
                          <span className="font-semibold">{log.provider}</span>
                        </div>
                        <span className="font-bold text-accent">{log.amount}</span>
                      </div>
                      <p className="text-xs text-muted-foreground ml-6">{formatUgandaDate(new Date(log.date))}</p>
                    </div>
                  ))}
              </div>
            )}

            <Button onClick={() => setOpenDialog("airtime")} variant="outline" className="w-full bg-transparent">
              <Plus className="w-4 h-4 mr-2" />
              Log Airtime
            </Button>
          </div>
        </SectionCard>

        {/* Car Fuel */}
        <SectionCard title="Car Fuel Tracking" description="Check and log fuel level">
          <div className="space-y-3">
            {data.carFuel ? (
              <div className="p-3 bg-muted/50 rounded-lg border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Fuel className="w-5 h-5 text-primary" />
                    <span className="font-bold">{data.carFuel.level}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setOpenDialog("fuel")} className="text-primary">
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Last checked: {formatUgandaDate(new Date(data.carFuel.lastChecked))}
                </p>
              </div>
            ) : (
              <Button onClick={() => setOpenDialog("fuel")} variant="outline" className="w-full bg-transparent">
                <Plus className="w-4 h-4 mr-2" />
                Log Fuel Level
              </Button>
            )}
          </div>
        </SectionCard>

        {/* Car Maintenance */}
        <SectionCard title="Car Maintenance" description="Keep car clean and prevent battery drainage">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 bg-muted/50 rounded-lg border border-border/50 text-center">
                <CarFront className="w-5 h-5 mx-auto mb-1 text-secondary" />
                <p className="text-xs text-muted-foreground mb-1">Last Cleaned</p>
                <p className="text-sm font-semibold">
                  {data.carMaintenance.lastCleaned
                    ? formatUgandaDate(new Date(data.carMaintenance.lastCleaned))
                    : "Not set"}
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg border border-border/50 text-center">
                <CarFront className="w-5 h-5 mx-auto mb-1 text-accent" />
                <p className="text-xs text-muted-foreground mb-1">Last Moved</p>
                <p className="text-sm font-semibold">
                  {data.carMaintenance.lastMoved
                    ? formatUgandaDate(new Date(data.carMaintenance.lastMoved))
                    : "Not set"}
                </p>
              </div>
            </div>
            {data.carMaintenance.notes && (
              <p className="text-sm text-muted-foreground p-2 bg-muted/30 rounded">{data.carMaintenance.notes}</p>
            )}
            <Button onClick={() => setOpenDialog("car")} variant="outline" className="w-full bg-transparent">
              <Edit className="w-4 h-4 mr-2" />
              Update Maintenance
            </Button>
          </div>
        </SectionCard>

        {/* Water Supply */}
        <SectionCard title="Water Supply Tracking" description="Track water availability">
          <div className="space-y-3">
            <div className="p-3 bg-muted/50 rounded-lg border border-border/50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Droplet className="w-5 h-5 text-primary" />
                  <Badge variant={data.waterSupply.status === "Good" ? "default" : "destructive"}>
                    {data.waterSupply.status}
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setOpenDialog("water")} className="text-primary">
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
              {data.waterSupply.lastChecked && (
                <p className="text-xs text-muted-foreground">
                  Last checked: {formatUgandaDate(new Date(data.waterSupply.lastChecked))}
                </p>
              )}
              {data.waterSupply.notes && <p className="text-sm mt-2">{data.waterSupply.notes}</p>}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Dialogs */}
      <ElectricityDialog
        open={openDialog === "electricity"}
        onOpenChange={(open) => setOpenDialog(open ? "electricity" : null)}
        onSave={(units) => {
          saveData({
            electricityUnits: { units, lastChecked: new Date().toISOString() },
          })
          setOpenDialog(null)
          toast({ title: "Updated", description: "Electricity units logged" })
        }}
        currentValue={data.electricityUnits?.units}
      />

      <TVDialog
        open={openDialog === "tv"}
        onOpenChange={(open) => setOpenDialog(open ? "tv" : null)}
        onSave={(provider, status, expiryDate) => {
          saveData({
            tvSubscription: { provider, status, expiryDate },
          })
          setOpenDialog(null)
          toast({ title: "Updated", description: "TV subscription updated" })
        }}
        currentValue={data.tvSubscription}
      />

      <AirtimeDialog
        open={openDialog === "airtime"}
        onOpenChange={(open) => setOpenDialog(open ? "airtime" : null)}
        onSave={(provider, amount) => {
          saveData({
            airtimeLog: [...data.airtimeLog, { date: new Date().toISOString(), amount, provider }],
          })
          setOpenDialog(null)
          toast({ title: "Logged", description: "Airtime entry added" })
        }}
      />

      <FuelDialog
        open={openDialog === "fuel"}
        onOpenChange={(open) => setOpenDialog(open ? "fuel" : null)}
        onSave={(level) => {
          saveData({
            carFuel: { level, lastChecked: new Date().toISOString() },
          })
          setOpenDialog(null)
          toast({ title: "Updated", description: "Fuel level logged" })
        }}
        currentValue={data.carFuel?.level}
      />

      <CarMaintenanceDialog
        open={openDialog === "car"}
        onOpenChange={(open) => setOpenDialog(open ? "car" : null)}
        onSave={(lastCleaned, lastMoved, notes) => {
          saveData({
            carMaintenance: { lastCleaned, lastMoved, notes },
          })
          setOpenDialog(null)
          toast({ title: "Updated", description: "Car maintenance updated" })
        }}
        currentValue={data.carMaintenance}
      />

      <WaterDialog
        open={openDialog === "water"}
        onOpenChange={(open) => setOpenDialog(open ? "water" : null)}
        onSave={(status, notes) => {
          saveData({
            waterSupply: { status, lastChecked: new Date().toISOString(), notes },
          })
          setOpenDialog(null)
          toast({ title: "Updated", description: "Water supply updated" })
        }}
        currentValue={data.waterSupply}
      />
    </div>
  )
}

// Dialog Components
function ElectricityDialog({
  open,
  onOpenChange,
  onSave,
  currentValue,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (units: string) => void
  currentValue?: string
}) {
  const [units, setUnits] = useState(currentValue || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (units) onSave(units)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log Electricity Units</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="units">Units Remaining</Label>
            <Input
              id="units"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              placeholder="e.g., 45 kWh"
              required
            />
          </div>
          <Button type="submit" className="w-full">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TVDialog({
  open,
  onOpenChange,
  onSave,
  currentValue,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (provider: string, status: string, expiryDate?: string) => void
  currentValue?: { provider: string; status: string; expiryDate?: string } | null
}) {
  const [provider, setProvider] = useState(currentValue?.provider || "")
  const [status, setStatus] = useState(currentValue?.status || "Active")
  const [expiryDate, setExpiryDate] = useState(currentValue?.expiryDate || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (provider) onSave(provider, status, expiryDate)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>TV Subscription</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="provider">Provider</Label>
            <Input
              id="provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="e.g., DSTV, GOTV"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Input
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="e.g., Active, Expired"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiry">Expiry Date (optional)</Label>
            <Input id="expiry" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AirtimeDialog({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (provider: string, amount: string) => void
}) {
  const [provider, setProvider] = useState("")
  const [amount, setAmount] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (provider && amount) {
      onSave(provider, amount)
      setProvider("")
      setAmount("")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log Airtime</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="airtime-provider">Provider</Label>
            <Input
              id="airtime-provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="e.g., MTN, Airtel"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g., UGX 10,000"
              required
            />
          </div>
          <Button type="submit" className="w-full">
            Log Airtime
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function FuelDialog({
  open,
  onOpenChange,
  onSave,
  currentValue,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (level: string) => void
  currentValue?: string
}) {
  const [level, setLevel] = useState(currentValue || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (level) onSave(level)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log Fuel Level</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fuel-level">Fuel Level</Label>
            <Input
              id="fuel-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              placeholder="e.g., Full, 3/4, Half"
              required
            />
          </div>
          <Button type="submit" className="w-full">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function CarMaintenanceDialog({
  open,
  onOpenChange,
  onSave,
  currentValue,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (lastCleaned: string, lastMoved: string, notes: string) => void
  currentValue: { lastCleaned: string; lastMoved: string; notes: string }
}) {
  const [lastCleaned, setLastCleaned] = useState(
    currentValue.lastCleaned ? new Date(currentValue.lastCleaned).toISOString().split("T")[0] : "",
  )
  const [lastMoved, setLastMoved] = useState(
    currentValue.lastMoved ? new Date(currentValue.lastMoved).toISOString().split("T")[0] : "",
  )
  const [notes, setNotes] = useState(currentValue.notes || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(lastCleaned, lastMoved, notes)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Car Maintenance</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cleaned">Last Cleaned</Label>
            <Input id="cleaned" type="date" value={lastCleaned} onChange={(e) => setLastCleaned(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="moved">Last Moved</Label>
            <Input id="moved" type="date" value={lastMoved} onChange={(e) => setLastMoved(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="car-notes">Notes (optional)</Label>
            <Textarea
              id="car-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional maintenance notes"
            />
          </div>
          <Button type="submit" className="w-full">
            Update
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function WaterDialog({
  open,
  onOpenChange,
  onSave,
  currentValue,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (status: string, notes: string) => void
  currentValue: { status: string; notes: string }
}) {
  const [status, setStatus] = useState(currentValue.status || "Good")
  const [notes, setNotes] = useState(currentValue.notes || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(status, notes)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Water Supply</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="water-status">Status</Label>
            <Input
              id="water-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="e.g., Good, Low, No Water"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="water-notes">Notes (optional)</Label>
            <Textarea
              id="water-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes about water supply"
            />
          </div>
          <Button type="submit" className="w-full">
            Update
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
