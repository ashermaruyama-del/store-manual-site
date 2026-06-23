"use client"

import { useState } from "react"
import {
  ArrowLeft,
  Plus,
  Search,
  Edit2,
  Trash2,
  Save,
  X,
  FileText,
  Hash,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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

interface ManualListProps {
  categories: Category[]
  onBack: () => void
  onUpdateCategories: (categories: Category[]) => void
  onSelectCategory: (category: Category) => void
  onViewItem: (item: ManualItem, category: Category) => void
}

export function ManualList({
  categories,
  onBack,
  onUpdateCategories,
  onSelectCategory,
  onViewItem,
}: ManualListProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<{ item: ManualItem; category: Category } | null>(null)
  const [newTitle, setNewTitle] = useState("")
  const [newContent, setNewContent] = useState("")
  const [newTags, setNewTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [newCategoryId, setNewCategoryId] = useState<string>("")
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")

  const categoryColors = [
    "bg-blue-500",
    "bg-indigo-500",
    "bg-green-500",
    "bg-orange-500",
    "bg-pink-500",
    "bg-purple-500",
    "bg-teal-500",
    "bg-red-500",
  ]

  // Get all manuals with category info
  const allManuals = categories.flatMap((category) =>
    category.items.map((item) => ({
      item,
      category,
    }))
  )

  // Filter manuals based on search and category
  const filteredManuals = allManuals.filter(({ item, category }) => {
    const matchesSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesCategory =
      selectedCategoryFilter === "all" || category.id === selectedCategoryFilter

    return matchesSearch && matchesCategory
  })

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim()
    if (trimmedTag && !newTags.includes(trimmedTag)) {
      setNewTags([...newTags, trimmedTag])
      setTagInput("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setNewTags(newTags.filter((tag) => tag !== tagToRemove))
  }

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      handleAddTag()
    }
  }

  const resetAddForm = () => {
    setNewTitle("")
    setNewContent("")
    setNewTags([])
    setTagInput("")
    setNewCategoryId("")
    setIsCreatingNewCategory(false)
    setNewCategoryName("")
  }

  const handleAddItem = () => {
    if (!newTitle.trim()) return
    // Validate category selection
    if (isCreatingNewCategory) {
      if (!newCategoryName.trim()) return
    } else if (!newCategoryId) {
      return
    }

    const newItem: ManualItem = {
      id: Date.now().toString(),
      title: newTitle,
      content: newContent,
      tags: newTags,
      updatedAt: "たった今",
    }

    let updatedCategories: Category[]

    if (isCreatingNewCategory) {
      // Create a brand new category with the typed name
      const newCategory: Category = {
        id: `cat-${Date.now()}`,
        title: newCategoryName.trim(),
        description: "新しく追加されたカテゴリー",
        icon: FileText,
        color: categoryColors[categories.length % categoryColors.length],
        items: [newItem],
      }
      updatedCategories = [...categories, newCategory]
    } else {
      updatedCategories = categories.map((cat) =>
        cat.id === newCategoryId ? { ...cat, items: [...cat.items, newItem] } : cat
      )
    }

    onUpdateCategories(updatedCategories)
    resetAddForm()
    setIsAddDialogOpen(false)
  }

  const handleDeleteItem = () => {
    if (!selectedItem) return

    const updatedCategories = categories.map((cat) =>
      cat.id === selectedItem.category.id
        ? { ...cat, items: cat.items.filter((item) => item.id !== selectedItem.item.id) }
        : cat
    )

    onUpdateCategories(updatedCategories)
    setSelectedItem(null)
    setIsDeleteDialogOpen(false)
  }

  const openDeleteDialog = (item: ManualItem, category: Category) => {
    setSelectedItem({ item, category })
    setIsDeleteDialogOpen(true)
  }

  const openEditDialog = (item: ManualItem, category: Category) => {
    setSelectedItem({ item, category })
    setNewTitle(item.title)
    setNewContent(item.content)
    setNewTags(item.tags || [])
    setTagInput("")
    setIsEditDialogOpen(true)
  }

  const handleEditItem = () => {
    if (!selectedItem || !newTitle.trim()) return

    const updatedCategories = categories.map((cat) =>
      cat.id === selectedItem.category.id
        ? {
            ...cat,
            items: cat.items.map((item) =>
              item.id === selectedItem.item.id
                ? { ...item, title: newTitle, content: newContent, tags: newTags, updatedAt: "たった今" }
                : item
            ),
          }
        : cat
    )

    onUpdateCategories(updatedCategories)
    setSelectedItem(null)
    setNewTitle("")
    setNewContent("")
    setNewTags([])
    setTagInput("")
    setIsEditDialogOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="flex items-center gap-4 h-16 px-4 lg:px-6">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">マニュアル一覧</h1>
              <p className="text-sm text-muted-foreground">
                全{allManuals.length}件のマニュアル
              </p>
            </div>
          </div>
          <div className="ml-auto">
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              新規追加
            </Button>
          </div>
        </div>
      </header>

      <main className="p-4 lg:p-8 max-w-5xl mx-auto">
        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="マニュアルを検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11"
            />
          </div>
          <Select value={selectedCategoryFilter} onValueChange={setSelectedCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="カテゴリーを選択" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべてのカテゴリー</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results count */}
        <div className="mb-4 text-sm text-muted-foreground">
          {filteredManuals.length}件のマニュアル
        </div>

        {/* Manual List */}
        <div className="space-y-3">
          {filteredManuals.length === 0 ? (
            <Card className="bg-card">
              <CardContent className="p-8 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>マニュアルが見つかりませんでした</p>
                <p className="text-sm mt-1">検索条件を変更してください</p>
              </CardContent>
            </Card>
          ) : (
            filteredManuals.map(({ item, category }) => {
              const Icon = category.icon
              return (
                <Card
                  key={`${category.id}-${item.id}`}
                  className="bg-card hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg ${category.color} flex items-center justify-center shrink-0 cursor-pointer`}
                        onClick={() => onSelectCategory(category)}
                      >
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => onViewItem(item, category)}
                      >
                        <p className="font-medium text-foreground">{item.title}</p>
                        {item.content && (
                          <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                            {item.content}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <Badge variant="outline" className="text-xs">
                            {category.title}
                          </Badge>
                          {item.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                          {item.tags.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{item.tags.length - 3}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            更新: {item.updatedAt}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-primary"
                          onClick={(e) => {
                            e.stopPropagation()
                            openEditDialog(item, category)
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation()
                            openDeleteDialog(item, category)
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <ChevronRight
                          className="w-5 h-5 text-muted-foreground cursor-pointer"
                          onClick={() => onViewItem(item, category)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </main>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>新規マニュアル追加</DialogTitle>
            <DialogDescription>新しいマニュアルを追加します</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">カテゴリー</label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto py-1 px-2 text-xs text-primary"
                  onClick={() => {
                    setIsCreatingNewCategory(!isCreatingNewCategory)
                    setNewCategoryId("")
                    setNewCategoryName("")
                  }}
                >
                  {isCreatingNewCategory ? "既存から選択" : "新しいカテゴリーを作成"}
                </Button>
              </div>
              {isCreatingNewCategory ? (
                <Input
                  placeholder="新しいカテゴリー名を入力"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
              ) : (
                <Select value={newCategoryId} onValueChange={setNewCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="カテゴリーを選択" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">タイトル</label>
              <Input
                placeholder="マニュアルのタイトルを入力"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">内容</label>
              <Textarea
                placeholder="マニュアルの内容を入力"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={6}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Hash className="w-4 h-4" />
                ハッシュタグ
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="タグを入力してEnter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
                <Button type="button" variant="outline" onClick={handleAddTag}>
                  追加
                </Button>
              </div>
              {newTags.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap mt-2">
                  {newTags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs flex items-center gap-1">
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                resetAddForm()
                setIsAddDialogOpen(false)
              }}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleAddItem}
              disabled={
                !newTitle.trim() ||
                (isCreatingNewCategory ? !newCategoryName.trim() : !newCategoryId)
              }
            >
              <Save className="w-4 h-4 mr-2" />
              追加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>マニュアル編集</DialogTitle>
            <DialogDescription>マニュアルの内容を編集します</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">タイトル</label>
              <Input
                placeholder="マニュアルのタイトルを入力"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">内容</label>
              <Textarea
                placeholder="マニュアルの内容を入力"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={6}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Hash className="w-4 h-4" />
                ハッシュタグ
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="タグを入力してEnter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
                <Button type="button" variant="outline" onClick={handleAddTag}>
                  追加
                </Button>
              </div>
              {newTags.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap mt-2">
                  {newTags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs flex items-center gap-1">
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              キャンセル
            </Button>
            <Button onClick={handleEditItem} disabled={!newTitle.trim()}>
              <Save className="w-4 h-4 mr-2" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>マニュアルを削除しますか？</AlertDialogTitle>
            <AlertDialogDescription>
              「{selectedItem?.item.title}」を削除します。この操作は取り消せません。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteItem}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              削除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
