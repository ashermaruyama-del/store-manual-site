"use client"

import { useState } from "react"
import {
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  GripVertical,
  FileText,
  Hash,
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

interface CategoryDetailProps {
  category: Category
  onBack: () => void
  onUpdateCategory: (category: Category) => void
}

export function CategoryDetail({ category, onBack, onUpdateCategory }: CategoryDetailProps) {
  const [items, setItems] = useState<ManualItem[]>(category.items)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ManualItem | null>(null)
  const [newTitle, setNewTitle] = useState("")
  const [newContent, setNewContent] = useState("")
  const [newTags, setNewTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")

  const Icon = category.icon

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

  const handleAddItem = () => {
    if (!newTitle.trim()) return

    const newItem: ManualItem = {
      id: Date.now().toString(),
      title: newTitle,
      content: newContent,
      tags: newTags,
      updatedAt: "たった今",
    }

    const updatedItems = [...items, newItem]
    setItems(updatedItems)
    onUpdateCategory({ ...category, items: updatedItems })
    setNewTitle("")
    setNewContent("")
    setNewTags([])
    setTagInput("")
    setIsAddDialogOpen(false)
  }

  const handleEditItem = () => {
    if (!selectedItem || !newTitle.trim()) return

    const updatedItems = items.map((item) =>
      item.id === selectedItem.id
        ? { ...item, title: newTitle, content: newContent, tags: newTags, updatedAt: "たった今" }
        : item
    )

    setItems(updatedItems)
    onUpdateCategory({ ...category, items: updatedItems })
    setSelectedItem(null)
    setNewTitle("")
    setNewContent("")
    setNewTags([])
    setTagInput("")
    setIsEditDialogOpen(false)
  }

  const handleDeleteItem = () => {
    if (!selectedItem) return

    const updatedItems = items.filter((item) => item.id !== selectedItem.id)
    setItems(updatedItems)
    onUpdateCategory({ ...category, items: updatedItems })
    setSelectedItem(null)
    setIsDeleteDialogOpen(false)
  }

  const openEditDialog = (item: ManualItem) => {
    setSelectedItem(item)
    setNewTitle(item.title)
    setNewContent(item.content)
    setNewTags(item.tags || [])
    setTagInput("")
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (item: ManualItem) => {
    setSelectedItem(item)
    setIsDeleteDialogOpen(true)
  }

  return (
    <div className="min-h-screen bg-background p-4 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-4 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          戻る
        </Button>

        <div className="flex items-start gap-4">
          <div
            className={`w-14 h-14 rounded-xl ${category.color} flex items-center justify-center shrink-0`}
          >
            <Icon className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">
              {category.title}
            </h1>
            <p className="text-muted-foreground">{category.description}</p>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)} className="shrink-0">
            <Plus className="w-4 h-4 mr-2" />
            新規追加
          </Button>
        </div>
      </div>

      {/* Items List */}
      <Card className="bg-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent" />
              マニュアル一覧
            </span>
            <Badge variant="secondary">{items.length}件</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>まだマニュアルがありません</p>
              <p className="text-sm mt-1">「新規追加」ボタンから追加してください</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
                >
                  <GripVertical className="w-5 h-5 text-muted-foreground/50 cursor-grab" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{item.title}</p>
                    {item.content && (
                      <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                        {item.content}
                      </p>
                    )}
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex items-center gap-1 mt-2 flex-wrap">
                        {item.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      更新: {item.updatedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(item)}
                      className="h-8 w-8"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDeleteDialog(item)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>新規マニュアル追加</DialogTitle>
            <DialogDescription>
              {category.title}カテゴリーに新しいマニュアルを追加します
            </DialogDescription>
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
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              キャンセル
            </Button>
            <Button onClick={handleAddItem} disabled={!newTitle.trim()}>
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
              「{selectedItem?.title}」を削除します。この操作は取り消せません。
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
