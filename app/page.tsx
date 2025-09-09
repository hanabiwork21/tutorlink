"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Users, Award, Star, GraduationCap, Clock, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"

interface TutorProfile {
  id: string
  name: string
  email: string
  subjects: string[]
  experience: string
  bio: string
  hourlyRate: number
  rating: number
  totalSessions: number
}

export default function TutoringHomepage() {
  const [tutors, setTutors] = useState<TutorProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        const tutorsQuery = query(collection(db, "users"), where("role", "==", "tutor"))
        const querySnapshot = await getDocs(tutorsQuery)
        const tutorData: TutorProfile[] = []

        querySnapshot.forEach((doc) => {
          const data = doc.data()
          tutorData.push({
            id: doc.id,
            name: data.name || "Unknown Tutor",
            email: data.email,
            subjects: data.subjects || [],
            experience: data.experience || "New tutor",
            bio: data.bio || "",
            hourlyRate: data.hourlyRate || 0,
            rating: data.rating || 0,
            totalSessions: data.totalSessions || 0,
          })
        })

        setTutors(tutorData)
      } catch (error) {
        console.error("Error fetching tutors:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTutors()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">EduTutor</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#tutors" className="text-foreground hover:text-primary transition-colors">
              Tutors
            </a>
            <a href="#subjects" className="text-foreground hover:text-primary transition-colors">
              Subjects
            </a>
            <a href="#testimonials" className="text-foreground hover:text-primary transition-colors">
              Reviews
            </a>
            <a href="#contact" className="text-foreground hover:text-primary transition-colors">
              Contact
            </a>
            <Link href="/parent-dashboard" className="text-foreground hover:text-primary transition-colors">
              Parent Dashboard
            </Link>
            <Link href="/tutor-dashboard" className="text-foreground hover:text-primary transition-colors">
              Tutor Dashboard
            </Link>
          </nav>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90" asChild>
            <Link href="/signup">Get Started</Link>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
            Empowering Students Through <span className="text-primary">Personalized Learning</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Expert tutors ready to help your child succeed. One-on-one sessions tailored to your learning style and
            goals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90" asChild>
              <Link href="/signup">Find Your Tutor</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-border text-foreground hover:bg-muted bg-transparent">
              Learn More
            </Button>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="bg-card p-4 rounded-full mb-4">
                <Users className="h-8 w-8 text-card-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">500+ Expert Tutors</h3>
              <p className="text-muted-foreground text-center">Qualified professionals across all subjects</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-card p-4 rounded-full mb-4">
                <Award className="h-8 w-8 text-card-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">98% Success Rate</h3>
              <p className="text-muted-foreground text-center">Students see improved grades within 3 months</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-card p-4 rounded-full mb-4">
                <Clock className="h-8 w-8 text-card-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Flexible Scheduling</h3>
              <p className="text-muted-foreground text-center">Sessions that fit your busy lifestyle</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Tutors */}
      <section id="tutors" className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Meet Our Expert Tutors</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our carefully selected tutors bring years of experience and passion for teaching
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading tutors...</p>
            </div>
          ) : tutors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {tutors.slice(0, 6).map((tutor) => (
                <Card key={tutor.id} className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardHeader className="text-center">
                    <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-muted flex items-center justify-center">
                      <Users className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <CardTitle className="text-card-foreground">{tutor.name}</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      {tutor.subjects.join(", ") || "Multiple Subjects"} • {tutor.experience}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-center gap-1 mb-4">
                      <Star className="h-4 w-4 fill-accent text-accent" />
                      <span className="font-semibold text-card-foreground">
                        {tutor.rating > 0 ? tutor.rating.toFixed(1) : "New"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center mb-4">
                      {tutor.subjects.slice(0, 3).map((subject, i) => (
                        <Badge key={i} variant="secondary" className="bg-secondary text-secondary-foreground">
                          {subject}
                        </Badge>
                      ))}
                    </div>
                    {tutor.hourlyRate > 0 && (
                      <p className="text-center text-sm text-muted-foreground">${tutor.hourlyRate}/hour</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No tutors available at the moment.</p>
              <p className="text-sm text-muted-foreground">
                Tutors can register to appear here and connect with students.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Subjects */}
      <section id="subjects" className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Subjects We Cover</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From elementary to advanced levels, we have expert tutors for every subject
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Mathematics", icon: "📊", students: "2,500+" },
              { name: "Science", icon: "🔬", students: "1,800+" },
              { name: "English", icon: "📚", students: "2,200+" },
              { name: "History", icon: "🏛️", students: "900+" },
              { name: "Languages", icon: "🌍", students: "1,200+" },
              { name: "Computer Science", icon: "💻", students: "1,500+" },
              { name: "Art & Design", icon: "🎨", students: "600+" },
              { name: "Music", icon: "🎵", students: "400+" },
            ].map((subject, index) => (
              <Card key={index} className="bg-card border-border hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-3">{subject.icon}</div>
                  <h3 className="font-semibold text-card-foreground mb-2">{subject.name}</h3>
                  <p className="text-sm text-muted-foreground">{subject.students} students</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section id="testimonials" className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Success Stories</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Hear from parents and students who have achieved their goals with our tutors
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                quote:
                  "My daughter's math grades improved from C to A+ in just 3 months. The personalized approach really works!",
                author: "Jennifer Martinez",
                role: "Parent",
                improvement: "C to A+",
              },
              {
                quote:
                  "The SAT prep sessions were incredible. I increased my score by 200 points and got into my dream college!",
                author: "Alex Thompson",
                role: "Student",
                improvement: "+200 SAT points",
              },
              {
                quote:
                  "Our tutor made chemistry fun and understandable. My son actually looks forward to his sessions now.",
                author: "David Kim",
                role: "Parent",
                improvement: "D to B+",
              },
            ].map((testimonial, index) => (
              <Card key={index} className="bg-card border-border">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <blockquote className="text-card-foreground mb-4 italic">"{testimonial.quote}"</blockquote>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-card-foreground">{testimonial.author}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                    <Badge className="bg-accent text-accent-foreground">{testimonial.improvement}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Ready to Get Started?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Contact us today to find the perfect tutor for your learning needs
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-6">Why Choose EduTutor?</h3>
              <div className="space-y-4">
                {[
                  "Personalized learning plans for every student",
                  "Flexible scheduling to fit your lifestyle",
                  "Progress tracking and regular updates",
                  "Affordable rates with no hidden fees",
                  "Money-back guarantee if not satisfied",
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                    <span className="text-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Get Your Free Consultation</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Tell us about your learning goals and we'll match you with the perfect tutor
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="First Name" className="bg-input border-border" />
                  <Input placeholder="Last Name" className="bg-input border-border" />
                </div>
                <Input placeholder="Email Address" type="email" className="bg-input border-border" />
                <Input placeholder="Phone Number" type="tel" className="bg-input border-border" />
                <Input placeholder="Subject of Interest" className="bg-input border-border" />
                <Textarea
                  placeholder="Tell us about your learning goals and current challenges..."
                  className="bg-input border-border min-h-[100px]"
                />
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" asChild>
                  <Link href="/signup">Schedule Free Consultation</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/50 border-t border-border py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold text-foreground">EduTutor</span>
              </div>
              <p className="text-muted-foreground mb-4">
                Empowering students through personalized learning experiences with expert tutors.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Services</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    One-on-One Tutoring
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    Group Sessions
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    Test Preparation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    Homework Help
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Subjects</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    Mathematics
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    Science
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    English
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    Languages
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Contact</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>📧 hello@edututor.com</li>
                <li>📞 (555) 123-4567</li>
                <li>📍 123 Education St, Learning City</li>
                <li>🕒 Mon-Fri: 8AM-8PM</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 EduTutor. All rights reserved. | Privacy Policy | Terms of Service</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
