"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PublicNavbar from "@/components/public-navbar";
import PublicFooter from "@/components/public-footer";
import BusinessDetailView from "@/components/business-detail-view";
import CategoryLocationView from "@/components/category-location-view";

export default function PublicDetail({
  kind,
  slug,
  initialItem = null,
  initialData = null,
  relatedBusinesses = [],
}) {
  const [data, setData] = useState(
    initialData
      ? initialData
      : initialItem
      ? { success: true, item: initialItem }
      : null
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(!initialData && !initialItem);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData && page === 1) {
      return;
    }
    if (initialItem && kind === "businesses" && page === 1) {
      return;
    }

    let active = true;
    const controller = new AbortController();
    (async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `/api/${kind}/${encodeURIComponent(slug)}?page=${page}&limit=12`,
          { signal: controller.signal }
        );
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "This page could not be found.");
        }
        if (active) setData(result);
      } catch (err) {
        if (active && err.name !== "AbortError") {
          setError(err.message || "Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [kind, slug, page, initialItem, initialData]);

  const item = data?.item;
  const parent = data?.parent;
  const isBusiness = kind === "businesses";
  const isCategory = kind === "categories";
  const children = data?.children || [];
  const businesses = isBusiness ? [] : data?.businesses || [];
  const pagination = data?.pagination || data?.businessPagination || null;
  const totalBusinesses = pagination?.total ?? businesses.length;
  const title = item?.name || (isBusiness ? "Local business" : isCategory ? "Category" : "Discover locally");
  const description =
    item?.description ||
    item?.tagline ||
    "Discover trusted local places, useful services and people worth knowing.";

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    const el = document.getElementById("places-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="directory-page saas-detail-wrapper">
      <PublicNavbar activePath={isBusiness ? "/businesses" : `/${kind}`} />

      {loading && !item ? (
        <section className="detail-state">
          <span className="eyebrow">JUST A MOMENT</span>
          <h1>Finding the good stuff…</h1>
          <p>Loading the details for this local page.</p>
        </section>
      ) : error && !item ? (
        <section className="detail-state">
          <span className="eyebrow">WE COULDN’T FIND THAT</span>
          <h1>Let’s find another way.</h1>
          <p>{error}</p>
          <Link
            className="detail-primary"
            href={isBusiness ? "/businesses" : isCategory ? "/categories" : "/locations"}
          >
            Browse {isBusiness ? "all businesses" : kind}
          </Link>
        </section>
      ) : item ? (
        isBusiness ? (
          <BusinessDetailView
            item={item}
            title={title}
            description={description}
            relatedBusinesses={relatedBusinesses}
          />
        ) : (
          <CategoryLocationView
            kind={kind}
            slug={slug}
            item={item}
            parent={parent}
            childrenList={children}
            businesses={businesses}
            places={data?.places || []}
            totalBusinesses={totalBusinesses}
            pagination={pagination}
            page={page}
            onPageChange={handlePageChange}
          />
        )
      ) : null}

      <PublicFooter />
    </main>
  );
}
