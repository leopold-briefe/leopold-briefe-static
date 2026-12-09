<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet 
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:tei="http://www.tei-c.org/ns/1.0"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    version="2.0"
    exclude-result-prefixes="xsl tei xs">
    
    <xsl:import href="./partials/html_navbar.xsl"/>
    <xsl:import href="./partials/html_head.xsl"/>
    <xsl:import href="./partials/html_footer.xsl"/>
    <xsl:import href="./partials/datatables_import.xsl"/>
    <xsl:import href="./partials/blockquote.xsl"/>
    <xsl:import href="./partials/zotero.xsl"/>
    <xsl:output encoding="UTF-8" media-type="text/html" method="html" version="5.0" indent="yes" omit-xml-declaration="yes"/>


    <xsl:template match="/">
        <xsl:variable name="doc_title" select="'Erwähnte (verzeichnete) Briefe'"/>
        <xsl:variable name="link" select="'mentioned-letters-toc.html'"/>
        <html class="h-100" lang="{$default_lang}">
            <head>
                <xsl:call-template name="html_head">
                    <xsl:with-param name="html_title" select="$doc_title"></xsl:with-param>
                </xsl:call-template>
                <xsl:call-template name="zoterMetaTags">
                    <xsl:with-param name="pageId" select="$link"></xsl:with-param>
                    <xsl:with-param name="zoteroTitle" select="$doc_title"></xsl:with-param>
                </xsl:call-template>
                <xsl:call-template name="datatables_import"/>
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
                    <div class="container-fluid">
                        <h1 class="display-5 text-center"><xsl:value-of select="$doc_title"/></h1>
                         <div id="custom-info-box" class="text-muted small text-center"></div>
                        <table id="myTable" class="table table-striped" data-page-length='25'>
                            <thead>
                                <tr>
                                    <th scope="col">Absendedatum</th>
                                    <th scope="col" data-dt-search="combined">Zielland oder Zielort</th>
                                    <th scope="col" data-dt-search="combined">Emfpänger (erschlossen)</th>
                                    <th scope="col" data-dt-visible="false">Kommentar</th>
                                    <th scope="col" data-dt-visible="false">Überlieferter Brief</th>
                                    <th scope="col" data-dt-visible="false">ID</th>
                                </tr>
                            </thead>
                            <tbody>
                                <xsl:for-each
                                    select=".//tei:correspDesc[@xml:id]">
                                    <xsl:sort select=".//tei:note[@type='not_before']/text()"></xsl:sort>
                                    <xsl:variable name="docId">
                                        <xsl:value-of select="@xml:id"/>
                                    </xsl:variable>
                                    <xsl:variable name="sortDate" select="./tei:correspAction[@type='sent']/tei:date"/>
                                    <tr>
                                        <td>
                                            <xsl:value-of select="$sortDate"/>
                                        </td>
                                        <td>
                                            <xsl:value-of select="./tei:correspAction[@type='received']//tei:placeName[@type='destination']/text()"/>
                                        </td>
                                        <td>
                                            <xsl:value-of select="./tei:correspAction[@type='received']//tei:persName[@type='addressee_worked_out']/text()"/>
                                        </td>
                                        <td>
                                            <xsl:value-of select="./tei:note[@type='anmerkung']/text()"/>
                                        </td>
                                        <td>
                                            <xsl:choose>
                                                <xsl:when test="./@corresp">
                                                    <xsl:for-each select="tokenize(normalize-space(@corresp), '\s+')">
                                                        <a href="{concat(replace(., '^#', ''), '.html')}"><xsl:value-of select="."/></a>
                                                        <xsl:if test="position() ne last()"><xsl:text> </xsl:text></xsl:if>
                                                    </xsl:for-each>
                                                </xsl:when>
                                                <xsl:otherwise/>
                                            </xsl:choose>
                                        </td>
                                        <td>
                                            <xsl:value-of select="$docId"/>
                                        </td>
                                    </tr>
                                </xsl:for-each>
                            </tbody>
                        </table>
                        <div class="text-center p-4">
                            <xsl:call-template name="blockquote">
                                <xsl:with-param name="pageId" select="'toc.html'"/>
                            </xsl:call-template>
                        </div>
                    </div>
                </main>
                <xsl:call-template name="html_footer"/>
                <script src="js/datatables_custom/datatables_custom.js"></script>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>