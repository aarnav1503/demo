import { CatalogView } from '../../components/product/CatalogView';

export function MedicinesPage() {
  return (
    <CatalogView
      catalogType="medicine"
      eyebrow="Prescription & OTC Dispensary"
      title="Medicines Catalogue"
      description="Browse pharmacist-verified prescription medications and trusted over-the-counter essentials. Every Rx-marked formulation requires a verified physician prescription prior to dispatch."
    />
  );
}
