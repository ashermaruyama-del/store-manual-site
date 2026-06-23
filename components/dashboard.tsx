"use client"

import { useState } from "react"
import {
  Navigation,
  Search,
  BookOpen,
  ClipboardList,
  HelpCircle,
  Menu,
  X,
  ChevronRight,
  FileText,
  Users,
  Package,
  CreditCard,
  Shield,
  Clock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CategoryDetail } from "./category-detail"
import { ManualList } from "./manual-list"

interface ManualItem {
  id: string
  title: string
  content: string
  tags: string[]
  updatedAt: string
}

interface Category {
  id: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  items: ManualItem[]
}

interface ViewCount {
  itemId: string
  categoryId: string
  title: string
  views: number
}

const initialCategories: Category[] = [
  {
    id: "opening",
    title: "開店業務",
    description: "開店時の準備手順とチェックリスト",
    icon: Clock,
    count: 12,
    color: "bg-blue-500",
    items: [
      { id: "1", title: "開店前チェックリスト", content: "店舗の照明、空調、レジの確認を行います。", tags: ["チェックリスト", "開店", "準備"], updatedAt: "3日前" },
      { id: "2", title: "釣り銭準備", content: "レジごとに釣り銭を準備し、金額を確認します。", tags: ["レジ", "釣り銭", "現金"], updatedAt: "1週間前" },
      { id: "3", title: "朝礼の進め方", content: "本日の予定、売上目標、注意事項を共有します。", tags: ["朝礼", "ミーティング", "連絡"], updatedAt: "2週間前" },
    ],
  },
  {
    id: "closing",
    title: "閉店業務",
    description: "閉店時の業務手順とセキュリティ",
    icon: Shield,
    count: 8,
    color: "bg-indigo-500",
    items: [
      { id: "1", title: "レジ締め作業", content: "売上金の集計と確認を行います。", tags: ["レジ", "売上", "締め"], updatedAt: "2日前" },
      { id: "2", title: "店舗セキュリティ確認", content: "施錠、警備システムの設定を確認します。", tags: ["セキュリティ", "施錠", "警備"], updatedAt: "5日前" },
    ],
  },
  {
    id: "customer",
    title: "接客対応",
    description: "お客様対応のガイドラインとマナー",
    icon: Users,
    count: 15,
    color: "bg-green-500",
    items: [
      { id: "1", title: "基本接客マナー", content: "挨拶、笑顔、丁寧な言葉遣いを心がけます。", tags: ["接客", "マナー", "挨拶"], updatedAt: "1日前" },
      { id: "2", title: "クレーム対応", content: "お客様の話を最後まで聞き、誠意を持って対応します。", tags: ["クレーム", "対応", "トラブル"], updatedAt: "4日前" },
      { id: "3", title: "返品・交換対応", content: "レシートを確認し、規定に沿って対応します。", tags: ["返品", "交換", "レシート"], updatedAt: "1週間前" },
    ],
  },
  {
    id: "inventory",
    title: "在庫管理",
    description: "商品の入荷、検品、棚卸し手順",
    icon: Package,
    count: 10,
    color: "bg-orange-500",
    items: [
      { id: "1", title: "入荷検品", content: "納品書と照合し、商品の数量と状態を確認します。", tags: ["入荷", "検品", "納品"], updatedAt: "3日前" },
      { id: "2", title: "棚卸し手順", content: "在庫リストに基づいて実数を確認します。", tags: ["棚卸し", "在庫", "カウント"], updatedAt: "1週間前" },
    ],
  },
  {
    id: "register",
    title: "レジ操作",
    description: "POSシステムと決済処理",
    icon: CreditCard,
    count: 18,
    color: "bg-pink-500",
    items: [
      { id: "1", title: "基本操作", content: "商品スキャン、金額入力、決済処理の手順です。", tags: ["レジ", "基本", "スキャン"], updatedAt: "2時間前" },
      { id: "2", title: "クレジットカード決済", content: "カード決済端末の操作方法です。", tags: ["クレジット", "カード", "決済"], updatedAt: "5時間前" },
      { id: "3", title: "電子マネー決済", content: "各種電子マネーの処理方法です。", tags: ["電子マネー", "決済", "キャッシュレス"], updatedAt: "1日前" },
      { id: "4", title: "エラー対応", content: "決済エラーが発生した場合の対処法です。", tags: ["エラー", "トラブル", "対処"], updatedAt: "3日前" },
    ],
  },
  {
    id: "documents",
    title: "各種書類",
    description: "申請書類と報告書のテンプレート",
    icon: FileText,
    count: 6,
    color: "bg-purple-500",
    items: [
      { id: "1", title: "有給休暇申請", content: "有給休暇を申請する際の手順です。", tags: ["有給", "休暇", "申請"], updatedAt: "1週間前" },
      { id: "2", title: "日報の書き方", content: "日報の記入項目と提出方法です。", tags: ["日報", "報告", "書類"], updatedAt: "2週間前" },
    ],
  },
]





export function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [categories, setCategories] = useState<Category[]>(initialCategories)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [searchResults, setSearchResults] = useState<{item: ManualItem, category: Category}[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showManualList, setShowManualList] = useState(false)
  const [viewCounts, setViewCounts] = useState<ViewCount[]>([
    { itemId: "3", categoryId: "customer", title: "返品・交換対応", views: 234 },
    { itemId: "1", categoryId: "closing", title: "レジ締め作業", views: 189 },
    { itemId: "1", categoryId: "documents", title: "有給休暇申請", views: 156 },
    { itemId: "4", categoryId: "register", title: "エラー対応", views: 142 },
  ])

  // Generate recent manuals from all categories
  const recentManuals = categories
    .flatMap((category) =>
      category.items.map((item) => ({
        id: `${category.id}-${item.id}`,
        title: item.title,
        category: category.title,
        categoryId: category.id,
        updated: item.updatedAt,
      }))
    )
    .sort((a, b) => {
      // Sort by most recent (this is a simple sort based on the update string)
      const order: Record<string, number> = {
        "たった今": 0,
        "2時間前": 1,
        "5時間前": 2,
        "1日前": 3,
        "2日前": 4,
        "3日前": 5,
        "4日前": 6,
        "5日前": 7,
        "1週間前": 8,
        "2週間前": 9,
      }
      return (order[a.updated] ?? 10) - (order[b.updated] ?? 10)
    })
    .slice(0, 5)

  // Generate popular questions from view counts
  const popularQuestions = viewCounts
    .map((vc) => {
      const category = categories.find((c) => c.id === vc.categoryId)
      const item = category?.items.find((i) => i.id === vc.itemId)
      return {
        id: `${vc.categoryId}-${vc.itemId}`,
        question: item?.title || vc.title,
        views: vc.views,
        categoryId: vc.categoryId,
        itemId: vc.itemId,
      }
    })
    .filter((q) => q.question)
    .sort((a, b) => b.views - a.views)
    .slice(0, 5)

  const incrementViewCount = (itemId: string, categoryId: string, title: string) => {
    setViewCounts((prev) => {
      const existing = prev.find((v) => v.itemId === itemId && v.categoryId === categoryId)
      if (existing) {
        return prev.map((v) =>
          v.itemId === itemId && v.categoryId === categoryId
            ? { ...v, views: v.views + 1 }
            : v
        )
      }
      return [...prev, { itemId, categoryId, title, views: 1 }]
    })
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.trim() === "") {
      setSearchResults([])
      setIsSearching(false)
      return
    }
    
    setIsSearching(true)
    const lowerQuery = query.toLowerCase()
    const results: {item: ManualItem, category: Category}[] = []
    
    categories.forEach((category) => {
      category.items.forEach((item) => {
        const titleMatch = item.title.toLowerCase().includes(lowerQuery)
        const contentMatch = item.content.toLowerCase().includes(lowerQuery)
        const tagMatch = item.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        
        if (titleMatch || contentMatch || tagMatch) {
          results.push({ item, category })
        }
      })
    })
    
    setSearchResults(results)
  }

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category)
    // Increment view count for the first item in category
    if (category.items.length > 0) {
      incrementViewCount(category.items[0].id, category.id, category.items[0].title)
    }
  }

  const handleViewItem = (item: ManualItem, category: Category) => {
    incrementViewCount(item.id, category.id, item.title)
    setSelectedCategory(category)
  }

  const handleBackToDashboard = () => {
    setSelectedCategory(null)
    setShowManualList(false)
  }

  const handleUpdateCategory = (updatedCategory: Category) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === updatedCategory.id ? updatedCategory : cat))
    )
    setSelectedCategory(updatedCategory)
  }

  const handleUpdateCategories = (updatedCategories: Category[]) => {
    setCategories(updatedCategories)
  }

  // Show manual list if selected
  if (showManualList) {
    return (
      <ManualList
        categories={categories}
        onBack={handleBackToDashboard}
        onUpdateCategories={handleUpdateCategories}
        onSelectCategory={(category) => {
          setShowManualList(false)
          setSelectedCategory(category)
        }}
        onViewItem={(item, category) => {
          incrementViewCount(item.id, category.id, item.title)
          setShowManualList(false)
          setSelectedCategory(category)
        }}
      />
    )
  }

  // Show category detail if a category is selected
  if (selectedCategory) {
    return (
      <CategoryDetail
        category={selectedCategory}
        onBack={handleBackToDashboard}
        onUpdateCategory={handleUpdateCategory}
      />
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="flex items-center justify-between h-16 px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <Navigation className="w-5 h-5 text-accent" />
              </div>
              <span className="font-bold text-lg text-foreground hidden sm:inline">SPLASH MANUAL</span>
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 mx-4 hidden md:flex justify-center">
            <div className="relative w-full max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="マニュアルを検索..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-11 h-10 bg-muted border-border"
              />
            </div>
          </div>

          {/* Spacer to balance logo width and keep search centered */}
          <div className="hidden md:block w-[180px]" />
        </div>

        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="マニュアルを検索..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-11 h-10 bg-muted border-border"
            />
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border transform transition-transform lg:translate-x-0 lg:static lg:inset-auto ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ top: "64px" }}
        >
          <nav className="p-4 space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-foreground"
              onClick={() => setShowManualList(true)}
            >
              <BookOpen className="w-5 h-5" />
              マニュアル一覧
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-foreground">
              <ClipboardList className="w-5 h-5" />
              チェックリスト
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-foreground">
              <HelpCircle className="w-5 h-5" />
              よくある質問
            </Button>
          </nav>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8">
          {/* Search Results */}
          {isSearching && (
            <Card className="mb-8 bg-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Search className="w-5 h-5 text-accent" />
                  検索結果: 「{searchQuery}」
                  <Badge variant="secondary">{searchResults.length}件</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {searchResults.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>検索結果が見つかりませんでした</p>
                    <p className="text-sm mt-1">別のキーワードで検索してください</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {searchResults.map(({ item, category }) => {
                      const Icon = category.icon
                      return (
                        <div
                          key={`${category.id}-${item.id}`}
                          className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                          onClick={() => handleCategoryClick(category)}
                        >
                          <div
                            className={`w-10 h-10 rounded-lg ${category.color} flex items-center justify-center shrink-0`}
                          >
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground">{item.title}</p>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {item.content}
                            </p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <Badge variant="outline" className="text-xs">
                                {category.title}
                              </Badge>
                              {item.tags.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  #{tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Categories Grid */}
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-4">カテゴリー</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <Card
                    key={category.id}
                    className="cursor-pointer hover:shadow-md transition-shadow bg-card"
                    onClick={() => handleCategoryClick(category)}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-12 rounded-xl ${category.color} flex items-center justify-center shrink-0`}
                        >
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-foreground">{category.title}</h3>
                            <Badge variant="secondary" className="text-xs">
                              {category.items.length}件
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {category.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Manuals */}
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-accent" />
                  最近更新されたマニュアル
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentManuals.map((manual) => (
                  <div
                    key={manual.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                    onClick={() => {
                      const cat = categories.find((c) => c.id === manual.categoryId)
                      if (cat) handleCategoryClick(cat)
                    }}
                  >
                    <div>
                      <p className="font-medium text-foreground">{manual.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {manual.category} • {manual.updated}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Popular Questions */}
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-accent" />
                  よく見られている質問
                </CardTitle>
                <CardDescription>過去30日間のアクセス数</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {popularQuestions.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                    onClick={() => {
                      const cat = categories.find((c) => c.id === item.categoryId)
                      if (cat) {
                        incrementViewCount(item.itemId, item.categoryId, item.question)
                        handleCategoryClick(cat)
                      }
                    }}
                  >
                    <p className="font-medium text-foreground">{item.question}</p>
                    <Badge variant="outline" className="shrink-0">
                      {item.views}回
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
