export interface Props {
  title: string
  image: string
  slug: string
  location: string
  date: string
  time: string
}

export const events: Props[] = [
  {
    title: "Next.js Summit 2026",
    image: "/images/event1.png",
    slug: "nextjs-summit-2026",
    location: "Bengaluru International Convention Centre, Bengaluru",
    date: "August 14, 2026",
    time: "10:00 AM IST",
  },
  {
    title: "React Native Builders Meetup",
    image: "/images/event2.png",
    slug: "react-native-builders-meetup",
    location: "91springboard, HSR Layout, Bengaluru",
    date: "August 22, 2026",
    time: "6:30 PM IST",
  },
  {
    title: "AI Product Design Lab",
    image: "/images/event3.png",
    slug: "ai-product-design-lab",
    location: "The Quorum, Hyderabad",
    date: "September 5, 2026",
    time: "2:00 PM IST",
  },
  {
    title: "Frontend Performance Conference",
    image: "/images/event4.png",
    slug: "frontend-performance-conference",
    location: "T-Hub, Hyderabad",
    date: "September 18, 2026",
    time: "9:30 AM IST",
  },
  {
    title: "DevOps Night India",
    image: "/images/event5.png",
    slug: "devops-night-india",
    location: "DLF Cyber Hub, Gurugram",
    date: "October 2, 2026",
    time: "7:00 PM IST",
  },
  {
    title: "Startup Tech Fest",
    image: "/images/event6.png",
    slug: "startup-tech-fest",
    location: "Nesco Exhibition Centre, Mumbai",
    date: "October 16, 2026",
    time: "11:00 AM IST",
  },
]
