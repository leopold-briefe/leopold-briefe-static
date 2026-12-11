<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:tei="http://www.tei-c.org/ns/1.0"
    xmlns:xs="http://www.w3.org/2001/XMLSchema" version="2.0" exclude-result-prefixes="xsl tei xs">

    <xsl:import href="./partials/html_navbar.xsl"/>
    <xsl:import href="./partials/html_head.xsl"/>
    <xsl:import href="./partials/html_footer.xsl"/>
    <xsl:import href="./partials/typesense_libs.xsl"/>
    <xsl:output encoding="UTF-8" media-type="text/html" method="html" version="5.0" indent="yes" omit-xml-declaration="yes"/>

    <xsl:template match="/">
        <xsl:variable name="doc_title" select="'Kalender'"/>
        <html class="h-100" lang="{$default_lang}">
            <head>
                <xsl:call-template name="html_head">
                    <xsl:with-param name="html_title" select="$doc_title"/>
                </xsl:call-template>
                <link rel="stylesheet" href="vendor/calendar-component/calendar.css"/>
                <link rel="stylesheet" href="css/calendar.css"/>
            </head>

            <body class="d-flex flex-column h-100">
                <xsl:call-template name="nav_bar"/>
                <main class="flex-shrink-0 flex-grow-1">
                    <nav style="--bs-breadcrumb-divider: '>';" aria-label="breadcrumb" class="ps-5 p-3">
                        <ol class="breadcrumb">
                            <li class="breadcrumb-item">
                                <a href="index.html">
                                    <xsl:value-of select="$project_short_title"/>
                                </a>
                            </li>
                            <li class="breadcrumb-item active" aria-current="page">
                                <xsl:value-of select="$doc_title"/>
                            </li>
                        </ol>
                    </nav>
                    <div class="container-fluid pb-4">
                        <div class="container">
                            <h1 class="display-5 text-center">
                                <xsl:value-of select="$doc_title"/>
                            </h1>
                            <h2 class="fs-4 text-center">Kalendarische Übersicht der überlieferten Originale sowie der in Schreibkalendern verzeichneten oder sonst erwähnten eigenhändigen Briefe Leopolds I.</h2>
                            <p class="lead pt-3 text-center">
                                Im Kalender werden Angaben aus dem <a href="toc.html">Katalog der eigenhändigen Originale</a> (Zielwert: ca. 5000–6000 Stück) sowie aus dem <a href="mentioned-letters.html">Verzeichnis der eigenhändigen Briefe</a>, die Leopold <a href="listevent.html">in seinen Schreibkalendern verzeichnete</a> oder die sonst nachweisbar sind (Zielwert: ca. 14.000 Stück), zusammengeführt. Schnittmengen und allerlei Unregelmäßigkeiten (z. B. inkonsistente Datierungen) werden beim Anklicken des jeweiligen Tages sichtbar.
                            </p>
                        </div>
                        <div id="calendar-container" class="px-4">
                            <acdh-ch-calendar>
                                <div class="calendar-menu">
                                    <label class="p2 text-center fs-2">
                                        <span>Jahr</span>
                                    </label>
                                    <acdh-ch-calendar-year-picker data-variant="sparse"></acdh-ch-calendar-year-picker>
                                    <section class="calendar-filters" aria-label="Briefsuche filtern">
                                        <span class="p2 text-center fs-2">Filter</span>
                                        <details class="calendar-filter" data-field="kind">
                                            <summary>Briefart <span class="calendar-filter-selected"></span></summary>
                                            <button type="button" class="btn btn-sm btn-outline-secondary">Auswahl zurücksetzen</button>
                                            <div class="calendar-filter-options"></div>
                                        </details>
                                        <details class="calendar-filter" data-field="recipient">
                                            <summary>Empfänger <span class="calendar-filter-selected"></span></summary>
                                            <input type="search" class="form-control form-control-sm" placeholder="Suchen" aria-label="Empfänger suchen"/>
                                            <button type="button" class="btn btn-sm btn-outline-secondary">Auswahl zurücksetzen</button>
                                            <div class="calendar-filter-options"></div>
                                        </details>
                                        <details class="calendar-filter" data-field="destination">
                                            <summary>Zustellungsort <span class="calendar-filter-selected"></span></summary>
                                            <input type="search" class="form-control form-control-sm" placeholder="Suchen" aria-label="Zustellungsort suchen"/>
                                            <button type="button" class="btn btn-sm btn-outline-secondary">Auswahl zurücksetzen</button>
                                            <div class="calendar-filter-options"></div>
                                        </details>
                                    </section>
                                    <span class="p2 text-center fs-2">Legende</span>
                                    <acdh-ch-calendar-legend>
                                        <ul class="list-unstyled">
                                            <li>
                                                <span class="dot erfasst"></span>
                                                <span class="legend-item">überlieferte Originale</span>
                                            </li>
                                            <li>
                                                <span class="dot verzeichnet"></span>
                                                <span class="legend-item">verzeichnete und erwähnte Briefe</span>
                                            </li>
                                            <li>
                                                <span class="dot mehrere_briefe"></span>
                                                <span class="legend-item">Original-, verzeichnete und erwähnte Briefe</span>
                                            </li>
                                        </ul>
                                    </acdh-ch-calendar-legend>
                                </div>
                                <div class="calendar-container text-center">
                                    <section class="calendar-overview" aria-labelledby="calendar-overview-title">
                                        <h2 id="calendar-overview-title">Gesamtübersicht</h2>
                                        <div class="table-responsive text-center">
                                            <div class="calendar-overview-content">
                                                <div class="calendar-overview-legend" aria-label="Anzahl der Kalendereinträge pro Monat">
                                                    <span><i data-level="0"></i> 0</span>
                                                    <span><i data-level="1"></i> 1–4</span>
                                                    <span><i data-level="2"></i> 5–9</span>
                                                    <span><i data-level="3"></i> 10–19</span>
                                                    <span><i data-level="4"></i> 20+</span>
                                                </div>
                                                <div class="calendar-overview-years"></div>
                                            </div>
                                        </div>
                                    </section>
                                    <h2 id="calendar-year-title"></h2>
                                    <acdh-ch-calendar-year data-variant="sparse"/>
                                </div>
                            </acdh-ch-calendar>
                        </div>
                    </div>
                </main>
                <xsl:call-template name="html_footer"/>
                <script type="module" src="js/calendar.js"/>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>
