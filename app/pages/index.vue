<script setup lang="ts">
type VehicleId = 'limousine' | 'hiace' | 'coaster' | 'coach50'
const selectedVehicle = ref<VehicleId>('limousine')

const handleSelectVehicle = (id: VehicleId) => {
  selectedVehicle.value = id
}
</script>

<template>
  <div>
    <Navbar />
    <main>
      <HeroSection />
      <FleetSection @select-vehicle="handleSelectVehicle" />
      <BookingSection :selected-vehicle="selectedVehicle" />
      <ServicesAndRoutesSection />
      <PartnersSection />
      <TestimonialsSection />
      <ArticlesPreviewSection />
    </main>
    <Footer />
    <FloatingWhatsApp />
    <ScrollToTop />
  </div>
</template>
