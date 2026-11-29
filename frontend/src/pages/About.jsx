import React from 'react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import NewsletterBox from '../components/NewsletterBox'

const About = () => {
  return (
    <div>
      <div className="text-2xl text-center pt-8 border-t border-gray-200">
        <Title text1="À PROPOS" text2=" DE NOUS" />
      </div>

      <div className="my-10 flex flex-col md:flex-row gap-16">
        <img
          className="w-full md:max-w-[450px]"
          src={assets.about}
          alt="À propos de nous"
        />

        <div className="flex flex-col justify-center gap-6 md:w-2/4 text-gray-600">
          <p>
            Nous sommes une boutique en ligne engagée à offrir des produits de
            qualité, soigneusement sélectionnés pour répondre aux besoins et aux
            attentes de nos clients. Notre objectif est de proposer une
            expérience d’achat simple, fiable et agréable.
          </p>

          <p>
            Grâce à une plateforme moderne et intuitive, nous facilitons la
            découverte de nos produits tout en garantissant un processus de
            commande sécurisé et transparent.
          </p>

          <b className="text-gray-800">Notre mission</b>

          <p>
            Notre mission est de fournir des produits de haute qualité à des
            prix compétitifs, tout en plaçant la satisfaction client au cœur de
            nos priorités. Nous croyons en une relation de confiance durable
            avec nos clients.
          </p>
        </div>
      </div>

      <div className="text-xl py-4">
        <Title text1="POURQUOI" text2=" NOUS CHOISIR" />
      </div>

      <div className="flex flex-col md:flex-row text-sm mb-20">
        <div className="border px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5">
          <b>Garantie de qualité</b>
          <p className="text-gray-600">
            Tous nos produits sont sélectionnés avec soin et soumis à des
            contrôles stricts afin de garantir leur qualité et leur fiabilité.
          </p>
        </div>

        <div className="border px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5">
          <b>Confort et simplicité</b>
          <p className="text-gray-600">
            Profitez d’une expérience d’achat fluide, d’une navigation intuitive
            et d’un processus de commande rapide, accessible à tout moment.
          </p>
        </div>

        <div className="border px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5">
          <b>Service client exceptionnel</b>
          <p className="text-gray-600">
            Notre équipe est toujours disponible pour vous accompagner, répondre
            à vos questions et assurer un suivi efficace de vos commandes.
          </p>
        </div>
      </div>

      <NewsletterBox />
    </div>
  )
}

export default About
