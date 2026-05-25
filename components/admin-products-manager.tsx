"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Package2, Pencil, Plus, Trash2 } from "lucide-react";
import { localizedPath } from "@/lib/locale-path";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const panelClass =
  "overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-foreground/10 backdrop-blur-md";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  original_price: number | null;
  image_url: string | null;
  is_new: boolean;
  category_id: string | null;
  category: { name: string } | null;
};

export function AdminProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitPhase, setSubmitPhase] = useState<"idle" | "upload" | "save">(
    "idle",
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    price: "",
    original_price: "",
    is_new: false,
    category_id: "",
  });

  const resetImageState = () => {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageSelect = (file: File | null) => {
    if (!file) {
      return;
    }

    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setFormError(null);
  };

  useEffect(() => {
    void Promise.all([fetchProducts(), fetchCategories()]);
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      const data = await response.json();
      if (response.ok) {
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/admin/products");
      const data = await response.json();
      if (!response.ok) {
        setListError(data.error || "Failed to load products");
        setProducts([]);
        return;
      }
      setListError(null);
      setProducts(data.products || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setListError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProduct(null);
    setFormError(null);
    resetImageState();
    setFormData({
      name: "",
      slug: "",
      price: "",
      original_price: "",
      is_new: false,
      category_id: categories[0]?.id ?? "",
    });
    setDialogOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormError(null);
    resetImageState();
    setImagePreview(product.image_url);
    setFormData({
      name: product.name,
      slug: product.slug,
      price: product.price.toString(),
      original_price: product.original_price?.toString() || "",
      is_new: product.is_new,
      category_id: product.category_id || "",
    });
    setDialogOpen(true);
  };

  const uploadProductImage = async (file: File, slug: string) => {
    const body = new FormData();
    body.append("file", file);
    body.append("slug", slug);

    const response = await fetch("/api/admin/upload", {
      method: "POST",
      body,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to upload image.");
    }

    return data.publicUrl as string;
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        fetchProducts();
      }
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const isEditing = Boolean(editingProduct);

    if (!isEditing && !imageFile) {
      setFormError("Please select a product image.");
      return;
    }

    if (isEditing && !imageFile && !editingProduct?.image_url) {
      setFormError("Please select a product image.");
      return;
    }

    setIsSubmitting(true);
    setSubmitPhase("idle");

    try {
      let imageUrl = editingProduct?.image_url ?? null;

      if (imageFile) {
        setSubmitPhase("upload");
        imageUrl = await uploadProductImage(imageFile, formData.slug);
      }

      if (!imageUrl) {
        setFormError("Product image is required.");
        return;
      }

      setSubmitPhase("save");

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug,
          price: parseFloat(formData.price),
          original_price: formData.original_price
            ? parseFloat(formData.original_price)
            : null,
          image_url: imageUrl,
          is_new: formData.is_new,
          category_id: formData.category_id || null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setDialogOpen(false);
        resetImageState();
        fetchProducts();
        return;
      }

      setFormError(data.error || "Failed to save product");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save product";
      setFormError(message);
      console.error("Failed to save product:", error);
    } finally {
      setIsSubmitting(false);
      setSubmitPhase("idle");
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      resetImageState();
      setFormError(null);
      setIsSubmitting(false);
      setSubmitPhase("idle");
    }
  };

  return (
    <div className="space-y-6">
      <Card className={panelClass}>
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Package2 className="h-5 w-5 text-primary" />
                Product management
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Create, edit, and delete products directly from the dashboard.
              </CardDescription>
            </div>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add product
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-center text-muted-foreground">
              Loading products...
            </div>
          ) : listError ? (
            <div className="p-6 text-sm leading-7 text-muted-foreground">
              {listError}
            </div>
          ) : products.length === 0 ? (
            <div className="p-6 text-sm leading-7 text-muted-foreground">
              No products in the catalog yet. Add your first product with the
              button above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="px-6 text-foreground">
                      Product
                    </TableHead>
                    <TableHead className="text-foreground">Category</TableHead>
                    <TableHead className="text-foreground">Price</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                    <TableHead className="text-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow
                      key={product.id}
                      className="border-border hover:bg-accent/30"
                    >
                      <TableCell className="px-6 font-medium text-foreground">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md border border-border bg-card">
                            <Image
                              src={product.image_url || "/placeholder.svg"}
                              alt=""
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                          <span>{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {product.category?.name ?? "Uncategorized"}
                      </TableCell>
                      <TableCell className="text-foreground">
                        {moneyFormatter.format(product.price)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            product.is_new
                              ? "border-primary/40 bg-primary/10 text-primary"
                              : "border-border text-muted-foreground"
                          }
                        >
                          {product.is_new ? "New" : "Live"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-muted-foreground hover:bg-accent hover:text-foreground"
                            onClick={() => handleEdit(product)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-muted-foreground hover:bg-accent hover:text-foreground"
                            onClick={() => handleDelete(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button
                            asChild
                            size="sm"
                            variant="ghost"
                            className="text-muted-foreground hover:bg-accent hover:text-foreground"
                          >
                            <Link
                              href={localizedPath(`/products/${product.slug}`)}
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="flex max-h-[min(90vh,720px)] flex-col gap-0 overflow-hidden border-border bg-background p-0 text-foreground sm:max-w-lg">
          <DialogHeader className="shrink-0 border-b border-border px-6 py-5">
            <DialogTitle>
              {editingProduct ? "Edit product" : "Create new product"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {editingProduct
                ? "Update the product details below"
                : "Fill in the details to create a new product"}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
              {formError ? (
                <p className="mb-4 text-sm text-destructive">{formError}</p>
              ) : null}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                    disabled={isSubmitting}
                    className="border-border bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    required
                    disabled={isSubmitting}
                    className="border-border bg-background"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      required
                      disabled={isSubmitting}
                      className="border-border bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="original_price">Original Price</Label>
                    <Input
                      id="original_price"
                      type="number"
                      step="0.01"
                      value={formData.original_price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          original_price: e.target.value,
                        })
                      }
                      disabled={isSubmitting}
                      className="border-border bg-background"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="product_image">
                    Product image
                    {!editingProduct ? (
                      <span className="text-muted-foreground"> (required)</span>
                    ) : null}
                  </Label>
                  <Input
                    ref={fileInputRef}
                    id="product_image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={isSubmitting}
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      if (file) {
                        handleImageSelect(file);
                      }
                    }}
                    className="cursor-pointer border-border bg-background file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary-foreground"
                  />
                  <p className="text-xs text-muted-foreground">
                    JPEG, PNG, WebP, or GIF - max 5 MB. Uploaded to Supabase
                    Storage on save.
                  </p>
                  {imagePreview ? (
                    <div className="relative mt-2 aspect-4/5 w-full max-w-50 overflow-hidden rounded-lg border border-border bg-card">
                      <Image
                        src={imagePreview}
                        alt="Product preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category_id">Category</Label>
                  <Select
                    value={formData.category_id}
                    disabled={isSubmitting}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category_id: value })
                    }
                  >
                    <SelectTrigger
                      id="category_id"
                      disabled={isSubmitting}
                      className="border-border bg-background text-foreground"
                    >
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent className="border-border bg-background text-foreground">
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {categories.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No categories found in Supabase. Add rows to the
                      categories table first.
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_new"
                    checked={formData.is_new}
                    disabled={isSubmitting}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, is_new: checked })
                    }
                  />
                  <Label htmlFor="is_new">Mark as new</Label>
                </div>
              </div>
            </div>
            <DialogFooter className="mt-0 shrink-0 border-t border-border bg-background px-6 py-4">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => handleDialogOpenChange(false)}
                className="border-border bg-transparent"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner className="mr-2" />
                    {submitPhase === "upload"
                      ? "Uploading image..."
                      : "Saving product..."}
                  </>
                ) : editingProduct ? (
                  "Update"
                ) : (
                  "Create"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
