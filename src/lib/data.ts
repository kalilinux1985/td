// Static placeholder content ported from the original HTML template.
// There is no backend yet: every page reads from this file.

export const siteName = "Taboo Toybox"
export const copyrightYear = 2026

export type User = {
  id: string
  name: string
  title: string
  avatar?: string
  online?: boolean
}

const avatar = (n: string) => `/images/avatars/${n}.jpg`

export const users = {
  samLanson: { id: "sam-lanson", name: "Sam Lanson", title: "Web Developer at Webestica", avatar: avatar("07") },
  loriFerguson: { id: "lori-ferguson", name: "Lori Ferguson", title: "Web Developer at Webestica", avatar: avatar("04") },
  francesGuerrero: { id: "frances-guerrero", name: "Frances Guerrero", title: "Designer", avatar: avatar("05"), online: true },
  loriStevens: { id: "lori-stevens", name: "Lori Stevens", title: "Marketing", avatar: avatar("06") },
  billyVasquez: { id: "billy-vasquez", name: "Billy Vasquez", title: "News anchor", avatar: avatar("11") },
  judyNguyen: { id: "judy-nguyen", name: "Judy Nguyen", title: "News anchor", avatar: avatar("10"), online: true },
  amandaReed: { id: "amanda-reed", name: "Amanda Reed", title: "Web Developer", avatar: avatar("02") },
  carolynOrtiz: { id: "carolyn-ortiz", name: "Carolyn Ortiz", title: "News anchor", avatar: avatar("placeholder") },
  samuelBishop: { id: "samuel-bishop", name: "Samuel Bishop", title: "Photographer", avatar: avatar("03") },
  bryanKnight: { id: "bryan-knight", name: "Bryan Knight", title: "Product manager", avatar: avatar("08") },
  dennisBarrett: { id: "dennis-barrett", name: "Dennis Barrett", title: "Engineer", avatar: avatar("09") },
  larryLawson: { id: "larry-lawson", name: "Larry Lawson", title: "Writer", avatar: avatar("12") },
} satisfies Record<string, User>

export const currentUser = {
  ...users.samLanson,
  bio: "I'd love to change the world, but they won’t give me the source code.",
  role: "Lead Developer",
  location: "New Hampshire",
  joined: "Nov 26, 2019",
  born: "October 20, 1990",
  status: "Single",
  email: "example@gmail.com",
  connections: 250,
  friends: 230,
  cover: "/images/bg/05.jpg",
  stats: [
    { label: "Post", value: "256" },
    { label: "Followers", value: "2.5K" },
    { label: "Following", value: "365" },
  ],
  overview:
    "He moonlights difficult engrossed it, sportsmen. Interested has all Devonshire difficulty gay assistance joy. Handsome met debating sir dwelling age material. As style lived he worse dried. Offered related so visitors we private removed.",
}

export type NavCategory = { label: string; items: string[] }

export const categories: NavCategory[] = [
  { label: "Used Underwear", items: ["Used Panties", "Used Thongs", "Used Lingerie", "Used Bras"] },
  {
    label: "Used Shoes",
    items: ["Used High Heels", "Used Flat Shoes", "Used Sneakers", "Used Slippers", "Used Uniform Shoes", "Used Boots"],
  },
  {
    label: "Used Hosiery",
    items: ["Used Socks", "Used Pantyhose", "Used Stockings", "Buy Feet Pics", "Sell Feet Pics"],
  },
  {
    label: "Used Clothing",
    items: ["Used Skirts", "Used Dresses", "Used Tops", "Used Gym Clothes", "Other Clothing", "Used Swimwear"],
  },
  {
    label: "Naughty Extras",
    items: [
      "Used Accessories",
      "Photo Sets",
      "Experiences",
      "Dick Ratings",
      "Used Sex Toys",
      "Sexting",
      "Girlfriend Experience - GFE",
    ],
  },
]

export type Notification = {
  id: string
  user?: User
  initials?: string
  text: string
  time: string
  unread?: boolean
  kind?: "friend-request" | "birthday"
}

export const notifications: Notification[] = [
  { id: "n1", user: users.loriFerguson, text: "sent you a friend request.", time: "Just now", unread: true, kind: "friend-request" },
  { id: "n2", user: users.amandaReed, text: "has a birthday today (Nov 12).", time: "2min", unread: true, kind: "birthday" },
  { id: "n3", initials: "WB", text: "Webestica has 15 likes and 1 new activity.", time: "1hr" },
  { id: "n4", user: users.judyNguyen, text: "liked your photo.", time: "4hr" },
]

export type Reply = { id: string; author: User; time: string; text: string; likes?: number }
export type Comment = Reply & { replies?: Reply[]; moreReplies?: number }

export type Post = {
  id: string
  author: User
  time: string
  title?: string
  text: string
  image?: string
  tags?: string[]
  likes: number
  comments: number
  shares: number
  commentList: Comment[]
}

const sampleComments: Comment[] = [
  {
    id: "c1",
    author: users.francesGuerrero,
    time: "5hr",
    text: "Removed demands expense account in outward tedious do. Particular way thoroughly unaffected projection.",
    likes: 3,
    moreReplies: 5,
    replies: [
      {
        id: "c1r1",
        author: users.loriStevens,
        time: "2hr",
        text: "See resolved goodness felicity shy civility domestic had but drawings offended yet answered Jennings perceive.",
        likes: 5,
      },
      { id: "c1r2", author: users.billyVasquez, time: "15min", text: "Wishing calling is warrant settled was lucky." },
    ],
  },
  {
    id: "c2",
    author: users.francesGuerrero,
    time: "4min",
    text: "Removed demands expense account in outward tedious do. Particular way thoroughly unaffected projection.",
    likes: 1,
    moreReplies: 6,
  },
]

export const posts: Post[] = [
  {
    id: "1",
    author: users.loriFerguson,
    time: "2hr",
    title: "Speedily say has suitable disposal add boy. On forth doubt miles of child.",
    text: "I'm thrilled to share that I've completed a graduate certificate course in project management with the president's honor roll.",
    image: "/images/bg/01.jpg",
    likes: 56,
    comments: 12,
    shares: 3,
    commentList: sampleComments,
  },
  {
    id: "2",
    author: { id: "apple-education", name: "Apple Education", title: "9 November at 23:29", avatar: "/images/logo/13.svg" },
    time: "9 Nov",
    text: "Find out how you can save time in the classroom this year. Earn recognition while you learn new skills on iPad and Mac. Start your first Apple Teacher badge today!",
    image: "/images/bg/03.jpg",
    likes: 128,
    comments: 12,
    shares: 3,
    commentList: [],
  },
  {
    id: "3",
    author: users.judyNguyen,
    time: "5hr",
    text: "I'm so privileged to be involved in the hiring process!",
    tags: ["internship", "hiring", "apply"],
    image: "/images/bg/06.jpg",
    likes: 41,
    comments: 8,
    shares: 2,
    commentList: sampleComments.slice(1),
  },
]

export const topBuyers: User[] = [
  { ...users.judyNguyen, title: "News anchor" },
  { ...users.amandaReed, title: "Web Developer" },
  { ...users.billyVasquez, title: "News anchor" },
  { ...users.loriFerguson, title: "Web Developer at Webestica" },
  { ...users.carolynOrtiz, title: "News anchor" },
]

export type ChatMessage = { id: string; fromMe?: boolean; text: string; time?: string; read?: boolean }

export type Conversation = {
  id: string
  name: string
  avatars: string[]
  preview: string
  time: string
  status: string
  online?: boolean
  unread?: boolean
  messages: ChatMessage[]
}

const defaultThread: ChatMessage[] = [
  { id: "m1", text: "Applauded no discovery in newspaper allowance am northward 😊", time: "6:15 AM" },
  { id: "m2", fromMe: true, text: "With pleasure" },
  { id: "m3", fromMe: true, text: "No visited raising gravity outward subject my cottage Mr be.", time: "6:20 AM", read: true },
  { id: "m4", text: "Please find the attached updated files", time: "12:16 PM" },
  { id: "m5", text: "How promotion excellent curiosity yet attempted happiness. Gay prosperous impression 😮", time: "3:22 PM" },
  { id: "m6", fromMe: true, text: "And sir dare view but over man. So at within mr to simple assure Mr disposing.", time: "5:35 PM" },
  { id: "m7", text: "Traveling alteration impression 🤐 six all uncommonly. Chamber hearing inhabit joy highest private.", time: "5:36 PM" },
]

export const conversations: Conversation[] = [
  {
    id: "judy-nguyen",
    name: "Judy Nguyen",
    avatars: [avatar("10")],
    preview: "Frances sent a photo.",
    time: "Just now",
    status: "Online",
    online: true,
    unread: true,
    messages: defaultThread,
  },
  {
    id: "carolyn-ortiz",
    name: "Carolyn Ortiz",
    avatars: [avatar("11")],
    preview: "You missed a call from Carolyn 🤙",
    time: "1min",
    status: "Last active 2 days",
    messages: [
      { id: "m1", text: "Night signs creeping yielding green Seasons.", time: "6:15 AM" },
      { id: "m2", fromMe: true, text: "Creeping earth under was You're without which image.", time: "6:20 AM", read: true },
      { id: "m3", text: "Thank you for prompt response", time: "12:16 PM" },
      { id: "m4", fromMe: true, text: "Moving living second beast Over fish place beast.", time: "5:35 PM" },
    ],
  },
  {
    id: "billy-vasquez",
    name: "Billy Vasquez",
    avatars: [avatar("12")],
    preview: "Day sweetness why cordially 😊",
    time: "2min",
    status: "Last active a month",
    messages: [
      { id: "m1", fromMe: true, text: "Hello" },
      { id: "m2", fromMe: true, text: "Made and For saw Creepeth place shall Moving.", time: "6:20 AM", read: true },
      { id: "m3", text: "Thank you for prompt response", time: "12:16 PM" },
    ],
  },
  {
    id: "dennis-ortiz",
    name: "Dennis, Ortiz",
    avatars: [avatar("01"), avatar("02")],
    preview: "Ortiz: I'm adding John",
    time: "10min",
    status: "2 members",
    messages: [
      { id: "m1", text: "Firmament day life also let subdue.", time: "6:15 AM" },
      { id: "m2", fromMe: true, text: "Yes" },
      { id: "m3", fromMe: true, text: "Hold do at tore in park feet near my case.", time: "6:20 AM", read: true },
      { id: "m4", text: "Void Fowl greater upon moveth bring gathering.", time: "3:22 PM" },
    ],
  },
  {
    id: "knight-billy-bryan",
    name: "Knight, Billy, Bryan",
    avatars: [avatar("03"), avatar("04"), avatar("05")],
    preview: "Billy: Thank you!",
    time: "2hrs",
    status: "3 members",
    messages: [
      { id: "m1", text: "Night signs creeping yielding green Seasons.", time: "6:15 AM" },
      { id: "m2", text: "Thank you for prompt response", time: "12:16 PM" },
      { id: "m3", text: "Won't that fish him whose won't also.", time: "3:22 PM" },
    ],
  },
  {
    id: "webestica-crew",
    name: "Webestica crew",
    avatars: [avatar("06"), avatar("07"), avatar("08"), avatar("placeholder")],
    preview: "You: Okay thanks, everyone.",
    time: "1 day",
    status: "4 members",
    messages: [
      { id: "m1", text: "Applauded no discovery in newspaper allowance am northward 😍", time: "6:15 AM" },
      { id: "m2", text: "Please find the attached updated files", time: "12:16 PM" },
      { id: "m3", fromMe: true, text: "Okay thanks, everyone.", time: "3:22 PM", read: true },
    ],
  },
]

export const connections = [
  {
    user: { ...users.loriFerguson, title: "Full Stack Web Developer" },
    shared: [avatar("01"), avatar("02"), avatar("03"), avatar("04")],
    sharedText: "Carolyn Ortiz, Frances Guerrero, and 20 other shared connections",
  },
  {
    user: { ...users.carolynOrtiz, title: "Web Developer · Freelancer" },
    shared: [avatar("04"), avatar("06"), avatar("07")],
    sharedText: "Amanda Reed, Lori Stevens, and 10 other shared connections",
  },
  {
    user: { ...users.samuelBishop, title: "Full Stack Web Developer" },
    shared: [],
    sharedText: "Joan Wallace and Larry Lawson shared connections",
  },
  {
    user: { ...users.bryanKnight, title: "Full Stack Web Developer" },
    shared: [],
    sharedText: "Samuel Bishop, Judy Nguyen, and 115 other shared connections",
  },
  {
    user: { ...users.amandaReed, title: "Full Stack Web Developer" },
    shared: [],
    sharedText: "Bryan Knight and Billy Vasquez shared connections",
  },
]

export const friends = [
  { user: users.amandaReed, mutual: "16 mutual connections" },
  { user: users.samuelBishop, mutual: "22 mutual connections" },
  { user: users.bryanKnight, mutual: "1 mutual connection" },
  { user: users.judyNguyen, mutual: "15 mutual connections" },
]

export const experience = [
  { company: "Apple Computer, Inc.", logo: "/images/logo/08.svg", period: "May 2015 – Present · 8 mos" },
  { company: "Microsoft Corporation", logo: "/images/logo/09.svg", period: "May 2017 – Present · 1 yr 5 mos" },
  { company: "Tata Consultancy Services", logo: "/images/logo/10.svg", period: "May 2022 – Present · 6 yrs 10 mos" },
]

export const interests = [
  { name: "Oracle", logo: "/images/logo/04.svg", followers: "7,546,224 followers" },
  { name: "Apple", logo: "/images/logo/13.svg", followers: "102B followers" },
  { name: "Elon Musk", logo: avatar("placeholder"), followers: "CEO of Tesla, Inc · 41B followers" },
  { name: "The X Factor", logo: "/images/logo/06.svg", followers: "9,654 followers" },
  { name: "Getbootstrap", logo: "/images/logo/12.svg", followers: "8,457,224 followers" },
]

export const albumPhotos = ["01", "02", "03", "04", "05", "06"].map((n) => `/images/albums/${n}.jpg`)

export const activity = [
  { id: "a1", user: users.samLanson, text: "updated a playlist.", meta: "Public", time: "Just now" },
  { id: "a2", user: users.billyVasquez, text: "saved a link.", meta: "Only me", time: "2min" },
  {
    id: "a3",
    initials: "SM",
    user: users.samLanson,
    text: "liked Frances Guerrero's comment.",
    quote: "This is the best picture I have come across today....",
    time: "1hr",
  },
  { id: "a4", user: users.judyNguyen, text: "likes Jacqueline Miller's photos.", quote: "✌️👌👍", time: "4hr" },
  {
    id: "a5",
    user: users.larryLawson,
    text: "replied to your comment on Blogzine blog theme.",
    quote: "Yes, I am so excited to see it live. 👍",
    time: "10hr",
  },
]

export const loginSessions = [
  { place: "London, UK", device: "This Apple iMac", status: "Active now" },
  { place: "California, USA", device: "Apple iMac", status: "Active now" },
  { place: "New York, USA", device: "Windows PC", status: "Active now" },
  { place: "Mumbai, India", device: "Windows PC", status: "Active now" },
]

export const footerLinks = [
  { href: "/profile/about", label: "About" },
  { href: "/settings", label: "Settings" },
  { href: "/privacy-and-terms", label: "Privacy & terms" },
]
