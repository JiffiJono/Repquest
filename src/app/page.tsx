import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Dumbbell, Flame, TrendingUp, Trophy, Zap } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold">RepQuest</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
          Stop Guessing.<br />Start Progressing.
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Know exactly when to add reps or weight—and enjoy doing it. 
          RepQuest turns double progression into a game with obvious next steps.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/sign-up">
            <Button size="lg" className="text-lg px-8">
              Start Your First Workout
            </Button>
          </Link>
        </div>
        <p className="text-sm text-muted-foreground mt-4">
          Free to start • No credit card required
        </p>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Progressive Overload—Made Fun
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <TrendingUp className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Clear Progress Path</CardTitle>
              <CardDescription>
                After every set, see exactly what to do next. Add reps or add weight—no guessing.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Flame className="h-10 w-10 text-orange-500 mb-2" />
              <CardTitle>Streaks & XP</CardTitle>
              <CardDescription>
                Build motivation with streaks, earn XP, and level up. Progress feels cumulative and visible.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Zap className="h-10 w-10 text-yellow-500 mb-2" />
              <CardTitle>Fast Logging</CardTitle>
              <CardDescription>
                Log sets in seconds. Simple exercise library and smart defaults mean less time tapping, more time lifting.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20 bg-secondary/30 rounded-3xl">
        <h2 className="text-3xl font-bold text-center mb-12">
          How Double Progression Works
        </h2>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-start gap-4 mb-8">
            <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
              1
            </div>
            <div>
              <h3 className="font-semibold text-lg">Start at the Bottom of Your Rep Range</h3>
              <p className="text-muted-foreground">
                Pick a weight and aim for 8 reps (for example). Complete all your sets.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 mb-8">
            <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
              2
            </div>
            <div>
              <h3 className="font-semibold text-lg">Add Reps Each Session</h3>
              <p className="text-muted-foreground">
                Next workout: try for 9 reps. Then 10, 11, 12. RepQuest tells you when you're ready.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
              3
            </div>
            <div>
              <h3 className="font-semibold text-lg">Increase Weight, Reset Reps</h3>
              <p className="text-muted-foreground">
                Hit 12 reps on all sets? Time to go heavier! Drop back to 8 reps at the new weight and repeat.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">
          Simple Pricing
        </h2>
        <p className="text-center text-muted-foreground mb-12">
          Start free, upgrade when you're ready
        </p>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Free</CardTitle>
              <CardDescription>Perfect for getting started</CardDescription>
              <div className="text-3xl font-bold">$0</div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  5 workouts per month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Progression tracking
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Streaks & XP
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  30+ exercises
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Link href="/sign-up" className="w-full">
                <Button variant="outline" className="w-full">
                  Start Free
                </Button>
              </Link>
            </CardFooter>
          </Card>
          <Card className="border-primary">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Pro</CardTitle>
                <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                  Popular
                </span>
              </div>
              <CardDescription>For serious lifters</CardDescription>
              <div className="text-3xl font-bold">
                $9.99<span className="text-base font-normal text-muted-foreground">/month</span>
              </div>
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
              <Link href="/sign-up" className="w-full">
                <Button className="w-full">
                  Start 7-Day Free Trial
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
        <p className="text-center text-sm text-muted-foreground mt-8">
          7-day money-back guarantee. Cancel anytime.
        </p>
      </section>

      {/* Social Proof Placeholder */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-secondary/50 rounded-3xl p-12 text-center">
          <Trophy className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            Join Thousands of Lifters Making Progress
          </h2>
          <p className="text-muted-foreground">
            "Finally, an app that tells me exactly what to do next!" — Happy User
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold mb-4">
          Ready to Start Progressing?
        </h2>
        <p className="text-muted-foreground mb-8">
          Your next lift is waiting. Let's make it count.
        </p>
        <Link href="/sign-up">
          <Button size="lg" className="text-lg px-8">
            Create Free Account
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-6 w-6 text-primary" />
            <span className="font-bold">RepQuest</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 RepQuest. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
