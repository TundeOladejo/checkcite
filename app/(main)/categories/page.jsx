"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { IoFilterOutline } from "react-icons/io5";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";
import AddDataModal from "@/components/modal/AddDataModal";
import AddDataConfigs from "@/components/input-configs/AddDataConfigs";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchCategories } from "@/lib/fetchCategories";
import { fetchInspections } from "@/lib/fetchInspections";
import { createClient } from "@/lib/supabase/client";

const tableConfigs = {
  categories: [
    { key: "category", label: "Name" },
    { key: "description", label: "Description" },
    { key: "inspectionCount", label: "Number Of Inspections" },
    { key: "categoryStatus", label: "Status" },
  ],
};

const tableModalConfigs = {
  categoriesFields: {
    title: "category",
    id: "id",
    dataFields: [
      { label: "Description", key: "description" },
      { label: "Number Of Inspections", key: "inspectionCount" },
      { label: "Status", key: "categoryStatus" },
    ],
  },
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  const supabase = createClient();

  const { addCategoryConfigs } = AddDataConfigs();
  const filterByOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const fetchedCategories = await fetchCategories();
      setCategories(fetchedCategories);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedCategory(type);

  const filteredData = {
    categories: categories
      .filter(
        (data) =>
          data.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        data.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        data.categoryStatus.toLowerCase().includes(searchTerm.toLowerCase()) ||
        data.inspectionCount.toString().includes(searchTerm)
      )
      .filter((data) => !selectedCategory || data.status === selectedCategory),
  };

  const handleAddCategory = async (categoryData) => {
    const value = categoryData.category.toLowerCase().replace(/\s+/g, "-");
    const organizationId = await fetchOrganizationId();
    const inspectionCount = 0;
    const categoryWithOrgId = {
      ...categoryData,
      organizationId,
      value,
      inspectionCount,
    };

    const { data, error } = await supabase
      .from("Category")
      .insert([categoryWithOrgId])
      .select();

    if (error) {
      console.error("Error adding category:", error);
      toast.error("Failed to add category. Please try again.");
    } else {
      const newCategory = data[0];
      setCategories((prev) => [newCategory, ...prev]);
      toast.success("Category added successfully.");
    }
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData?.id) return;

    if (updatedData.category) {
      updatedData.value = updatedData.category.toLowerCase().replace(/\s+/g, "-");
    }

    const { error } = await supabase
      .from("Category")
      .update(updatedData)
      .eq("id", updatedData.id);

    if (error) {
      console.error("Error updating category:", error);
      toast.error("Failed to update category. Please try again.");
    } else {
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === updatedData.id ? { ...cat, ...updatedData } : cat
        )
      );
      toast.success("Category updated successfully.");
    }
  };

  const handleDelete = async (row) => {
    const categoryName = row.value;
    const categoryId = row.id;

    try {
      const inspections = await fetchInspections();
      const isCategoryInUse = inspections.some((doc) => doc.category === categoryName);

      if (isCategoryInUse) {
        toast.error("Cannot delete category. It is in use.");
        return;
      }

      const { error } = await supabase
        .from("Category")
        .delete()
        .eq("id", categoryId);

      if (error) throw error;

      setCategories((prev) => prev.filter((cat) => cat.id !== categoryId));
      toast.success("Category deleted successfully.");
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category. Please try again.");
    }
  };

  return (
    <section id="" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Categories
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Add and manage categories.
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
            <AddDataModal
              dialogBtnTitle="Add Category"
              dialogTitle="Add a category type"
              inputs={addCategoryConfigs}
              onSubmit={handleAddCategory}
              triggerId={""}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative flex-col gap-2 md:grow-0">
          <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search categories by name, description, no of inspections, status"
            className="w-full text-sm rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
            onChange={handleSearchChange}
          />
        </div>

        <div className="flex gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="xl">
                <IoFilterOutline className="h-6 w-6 md:hidden" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap text-sm font-bold ">
                  Filter by{" "}
                  <span className="text-[#D22779]">
                    {selectedCategory
                      ? filterByOptions.find(
                        (opt) => opt.value === selectedCategory
                      ).label
                      : "Status"}
                  </span>
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                Filter by <span className="text-[#D22779]">Status</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                onClick={() => handleTypeChange("")}
                checked={!selectedCategory}
              >
                All
              </DropdownMenuCheckboxItem>
              {filterByOptions.map((option, index) => (
                <DropdownMenuCheckboxItem
                  key={index}
                  onClick={() => handleTypeChange(option.value)}
                  checked={selectedCategory === option.value}
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 mt-4 overflow-auto">
        {loading ? (
          <Skeleton className="w-full h-[400px] rounded" />
        ) : (
          <TableComponent
            dataHead={tableConfigs.categories}
            dataRows={filteredData.categories}
            dataFields={tableModalConfigs.categoriesFields}
            inputs={addCategoryConfigs}
            handleUpdate={handleUpdate}
            handleDelete={handleDelete}
            hasAction={true}
            emptyStatusIcon={
              <Image src="/noFacility.svg" alt="Image" width={56} height={64} />
            }
            emptyStatusTitle="You haven’t added category"
            emptyStatusDescription="All categories you add can be seen and managed here."
          />
        )}
      </div>
    </section>
  );
};

export default Page;
