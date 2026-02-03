"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Crown, Loader2, ArrowLeft } from "lucide-react"

export default function UpgradePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState<string | null>(null)
  
  async function handleCheckout(priceId: string) {
    setIsLoading(priceId)
    
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      })
      
      const data = await response.json()
      
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error || "Failed to create checkout session")
      }
    } catch (error) {
      console.error("Checkout error:", error)
      setIsLoading(null)
    }
  }
  
  return (
    <div className="space-y-6 pb-20">
      <div>
        <Link href="/app" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
        <h1 className="text-2xl font-bold">Upgrade to Pro</h1>
        <p className="text-muted-foreground">Unlock unlimited workouts and more features</p>
      </div>
      
      <div className="grid gap-4">
        {/* Monthly Plan */}
        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-primary" />
                Pro Monthly
              </CardTitle>
            </div>
            <CardDescription>
              <span className="text-3xl font-bold text-foreground">$9.99</span>
              <span className="text-muted-foreground">/month</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Unlimited workouts
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Custom exercises
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Detailed analytics
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Export workout history
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Priority support
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              onClick={() => handleCheckout(process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_MONTHLY || 'price_monthly')}
              disabled={!!isLoading}
            >
              {isLoading === (process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_MONTHLY || 'price_monthly') && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Start 7-Day Free Trial
            </Button>
          </CardFooter>
        </Card>
        
        {/* Yearly Plan */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                Pro Yearly
              </CardTitle>
              <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                Save 20%
              </span>
            </div>
            <CardDescription>
              <span className="text-3xl font-bold text-foreground">$95.99</span>
              <span className="text-muted-foreground">/year</span>
              <span className="text-sm text-muted-foreground ml-2">($8/month)</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                Everything in Monthly
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                2 months free
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => handleCheckout(process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_YEARLY || 'price_yearly')}
              disabled={!!isLoading}
            >
              {isLoading === (process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_YEARLY || 'price_yearly') && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Choose Yearly
            </Button>
          </CardFooter>
        </Card>
      </div>
      
      <p className="text-center text-sm text-muted-foreground">
        7-day money-back guarantee. Cancel anytime.
      </p>
    </div>
  )
}
